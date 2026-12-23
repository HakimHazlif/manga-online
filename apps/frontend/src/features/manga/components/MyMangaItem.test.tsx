import { makeManga } from '@/__test__/utils/dashboardManga';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyMangaItem from './MyMangaItem';

const setup = (props: Partial<Parameters<typeof MyMangaItem>[0]> = {}) => {
  const handlers = { onEdit: jest.fn(), onDelete: jest.fn() };
  render(
    <ul>
      <MyMangaItem
        manga={makeManga()}
        statusLabel="مستمر"
        canEdit
        canDelete
        {...handlers}
        {...props}
      />
    </ul>,
  );
  return handlers;
};

describe('MyMangaItem: how a manga is shown', () => {
  it('shows the name and the status', () => {
    setup({ manga: makeManga({ name: 'Naruto' }), statusLabel: 'مكتمل' });

    expect(screen.getByText('Naruto')).toBeInTheDocument();
    expect(screen.getByText('مكتمل')).toBeInTheDocument();
  });

  it('omits the status when it is unknown', () => {
    setup({ statusLabel: undefined });

    expect(screen.queryByText('مستمر')).not.toBeInTheDocument();
  });

  it.each([
    [0, '0'],
    [950, '950'],
    [1500, '1.5K'],
    [2_000_000, '2M'],
  ])('shows %i views as %s', (views, text) => {
    setup({ manga: makeManga({ views }) });

    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByText('مشاهدة')).toBeInTheDocument();
  });

  it('shows 0 views when the count is missing', () => {
    setup({ manga: makeManga({ views: undefined as unknown as number }) });

    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('shows the cover served by the backend', () => {
    setup({ manga: makeManga({ slug: 'one-piece' }) });

    expect(document.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining(
        encodeURIComponent('/img/manga/one-piece/cover.webp'),
      ),
    );
  });

  it('links to the management page of the manga', () => {
    setup({ manga: makeManga({ id: 'manga-42', slug: 'one-piece' }) });

    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      '/dashboard/manga/manga-42',
    );
  });
});

describe('MyMangaItem: actions follow the permissions it is given', () => {
  it('shows both actions when the user may edit and delete', () => {
    setup({ manga: makeManga({ name: 'Bleach' }) });

    expect(
      screen.getByRole('button', { name: 'تعديل Bleach' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'حذف Bleach' }),
    ).toBeInTheDocument();
  });

  it('hides the edit action without permission', () => {
    setup({ canEdit: false });

    expect(
      screen.queryByRole('button', { name: /تعديل/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /حذف/ })).toBeInTheDocument();
  });

  it('hides the delete action without permission', () => {
    setup({ canDelete: false });

    expect(
      screen.queryByRole('button', { name: /حذف/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /تعديل/ })).toBeInTheDocument();
  });

  it('shows no action at all for a read-only user', () => {
    setup({ canEdit: false, canDelete: false });

    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('calls only the handler of the pressed action', async () => {
    const { onEdit, onDelete } = setup();

    await userEvent.click(screen.getByRole('button', { name: /تعديل/ }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: /حذف/ }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});
