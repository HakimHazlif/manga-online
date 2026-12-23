import { createTestStore } from '@/__test__/utils/testStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { ComictypeApiService } from '../services/comictype.api.service';
import { useManagedComictypes } from '../hooks/useManagedComictypes';
import ComictypesManager from './ComictypesManager';

jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: jest.fn() }),
  usePathname: () => '/dashboard/comictypes',
}));
jest.mock('../../permission/hooks/usePermissions');
jest.mock('../hooks/useManagedComictypes');
jest.mock('../services/comictype.api.service');

const grant = (...names: string[]) =>
  jest.mocked(usePermissions).mockReturnValue({
    permissions: new Set(names),
    isLoading: false,
    isError: false,
  });

const comictype = (id: string, label: string, mangaCount: number) => ({
  id,
  label,
  mangaCount,
  createdAt: new Date(),
  updatedAt: new Date(),
});

const ALL = ['add_comictype', 'edit_comictype', 'delete_comictype'];

// Not `renderWithProviders`: it imports `SessionProvider.context` with a casing
// that does not resolve on a case-sensitive file system.
const renderManager = () =>
  render(
    <Provider store={createTestStore()}>
      <QueryClientProvider client={new QueryClient()}>
        <ComictypesManager />
      </QueryClientProvider>
    </Provider>,
  );

describe('ComictypesManager', () => {
  beforeEach(() => {
    jest.mocked(useManagedComictypes).mockReturnValue({
      data: {
        data: [comictype('1', 'Manga', 3), comictype('2', 'Manhua', 0)],
        pagination: { page: 1, pages: 1, total: 2, resultsNumber: 2 },
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useManagedComictypes>);
  });

  it('shows no actions without the permissions', () => {
    grant();
    renderManager();

    expect(screen.getByText('Manga')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('disables deleting a type that has manga', () => {
    grant(...ALL);
    renderManager();

    expect(
      screen.getByRole('button', { name: 'حذف النوع Manga' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'حذف النوع Manhua' }),
    ).toBeEnabled();
  });

  it('creates a type with a trimmed label', async () => {
    grant(...ALL);
    renderManager();

    await userEvent.click(screen.getByRole('button', { name: 'إضافة نوع' }));
    await userEvent.type(screen.getByLabelText('اسم النوع'), '  Webtoon  ');
    await userEvent.click(screen.getByRole('button', { name: 'إضافة' }));

    await waitFor(() =>
      expect(ComictypeApiService.create).toHaveBeenCalledWith({
        label: 'Webtoon',
      }),
    );
  });

  it('does not submit a label that is too short', async () => {
    grant(...ALL);
    renderManager();

    await userEvent.click(screen.getByRole('button', { name: 'إضافة نوع' }));
    await userEvent.type(screen.getByLabelText('اسم النوع'), 'a');
    await userEvent.click(screen.getByRole('button', { name: 'إضافة' }));

    expect(
      await screen.findByText('اسم النوع يجب أن لا يقل عن حرفين'),
    ).toBeInTheDocument();
    expect(ComictypeApiService.create).not.toHaveBeenCalled();
  });

  it('saves a renamed type', async () => {
    grant(...ALL);
    renderManager();

    await userEvent.click(
      screen.getByRole('button', { name: 'تعديل النوع Manga' }),
    );
    const input = screen.getByLabelText('اسم النوع');
    await userEvent.clear(input);
    await userEvent.type(input, 'Comics');
    await userEvent.click(
      screen.getByRole('button', { name: 'حفظ التعديلات' }),
    );

    await waitFor(() =>
      expect(ComictypeApiService.update).toHaveBeenCalledWith('1', {
        label: 'Comics',
      }),
    );
  });

  it('deletes an unused type after confirmation', async () => {
    grant(...ALL);
    renderManager();

    await userEvent.click(
      screen.getByRole('button', { name: 'حذف النوع Manhua' }),
    );
    expect(ComictypeApiService.delete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'حذف' }));

    await waitFor(() =>
      expect(ComictypeApiService.delete).toHaveBeenCalledWith('2'),
    );
  });
});
