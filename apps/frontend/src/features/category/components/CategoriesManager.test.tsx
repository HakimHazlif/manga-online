import { describe, expect, it } from '@jest/globals';
import '@testing-library/jest-dom/jest-globals';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CategoriesManager from './CategoriesManager';
import { useManagedCategories } from '../hooks/useManagedCategories';
import { useCategoryMutations } from '../hooks/useCategoryMutations';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock('../../permission/hooks/usePermissions');
jest.mock('../hooks/useManagedCategories');
jest.mock('../hooks/useCategoryMutations');

const remove = jest.fn();

const category = (name: string, mangaCount: number) => ({
  id: name,
  name,
  slug: name.toLowerCase(),
  mangaCount,
});

const renderWith = (permissions: string[]) => {
  jest.mocked(usePermissions).mockReturnValue({
    permissions: new Set(permissions),
    isLoading: false,
    isError: false,
  });
  jest.mocked(useManagedCategories).mockReturnValue({
    data: {
      data: [category('Used', 3), category('Free', 0)],
      pagination: { pages: 1 },
    },
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  } as unknown as ReturnType<typeof useManagedCategories>);
  jest.mocked(useCategoryMutations).mockReturnValue({
    create: { mutate: jest.fn(), isPending: false },
    update: { mutate: jest.fn(), isPending: false },
    remove: { mutate: remove, isPending: false },
  } as unknown as ReturnType<typeof useCategoryMutations>);

  return render(<CategoriesManager />);
};

const button = (name: string) => screen.queryByRole('button', { name });

describe('CategoriesManager', () => {
  it('shows no action without the matching permission', () => {
    renderWith(['manage_categories']);

    expect(button('إضافة تصنيف')).not.toBeInTheDocument();
    expect(button('تعديل Free')).not.toBeInTheDocument();
    expect(button('حذف Free')).not.toBeInTheDocument();
  });

  it('shows the actions the permissions allow', () => {
    renderWith(['add_category', 'edit_category', 'delete_category']);

    expect(button('إضافة تصنيف')).toBeInTheDocument();
    expect(button('تعديل Used')).toBeInTheDocument();
    expect(button('حذف Free')).toBeInTheDocument();
  });

  it('does not offer to delete a category bound to manga', async () => {
    renderWith(['delete_category']);

    await userEvent.click(button('حذف Used')!);

    expect(button('حذف Used')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByText(/هل أنت متأكد/)).not.toBeInTheDocument();
  });

  it('deletes an unbound category after confirmation', async () => {
    renderWith(['delete_category']);

    await userEvent.click(button('حذف Free')!);
    await userEvent.click(button('حذف')!);

    expect(remove).toHaveBeenCalledWith('Free', expect.anything());
  });
});
