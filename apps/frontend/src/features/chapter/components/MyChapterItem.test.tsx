import { makeManagedChapter } from '@/__test__/utils/chapterDashboard';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyChapterItem from './MyChapterItem';

const setup = (
  props: Partial<React.ComponentProps<typeof MyChapterItem>> = {},
) => {
  const handlers = { onEdit: jest.fn(), onDelete: jest.fn() };
  render(
    <ul>
      <MyChapterItem
        chapter={makeManagedChapter()}
        canEdit
        canDelete
        {...handlers}
        {...props}
      />
    </ul>,
  );
  return handlers;
};

describe('MyChapterItem', () => {
  describe('data', () => {
    it('shows the manga, number, title, volume and views', () => {
      setup();

      const item = screen.getByRole('listitem');
      expect(within(item).getByText('ون بيس')).toBeInTheDocument();
      expect(within(item).getByText('12')).toBeInTheDocument();
      expect(within(item).getByText(/المواجهة/)).toBeInTheDocument();
      expect(within(item).getByText(/المجلد 2/)).toBeInTheDocument();
      expect(within(item).getByText('مشاهدة')).toBeInTheDocument();
    });

    it('formats large view counts compactly', () => {
      setup({ chapter: makeManagedChapter({ views: 1500 }) });

      expect(screen.getByRole('listitem')).toHaveTextContent('1.5');
    });

    it('omits the title and volume when the chapter has none', () => {
      setup({ chapter: makeManagedChapter({ name: '', volume: null }) });

      const item = screen.getByRole('listitem');
      expect(item).not.toHaveTextContent('—');
      expect(item).not.toHaveTextContent('المجلد');
    });

    it('shows zero views when the count is missing', () => {
      setup({
        chapter: makeManagedChapter({ views: undefined as unknown as number }),
      });

      expect(screen.getByRole('listitem')).toHaveTextContent('0');
    });

    it('links to the first page of the chapter in the reader', () => {
      setup();

      expect(screen.getByRole('link')).toHaveAttribute(
        'href',
        expect.stringContaining('/one-piece/chapter-12'),
      );
    });
  });

  describe('controlled access', () => {
    it('shows both actions when the user may edit and delete', () => {
      setup();

      expect(
        screen.getByRole('button', { name: 'تعديل الفصل 12 من ون بيس' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'حذف الفصل 12 من ون بيس' }),
      ).toBeInTheDocument();
    });

    it('hides the edit action when the user may not edit', () => {
      setup({ canEdit: false });

      expect(screen.queryByRole('button', { name: /تعديل/ })).toBeNull();
      expect(screen.getByRole('button', { name: /حذف/ })).toBeInTheDocument();
    });

    it('hides the delete action when the user may not delete', () => {
      setup({ canDelete: false });

      expect(screen.queryByRole('button', { name: /حذف/ })).toBeNull();
      expect(screen.getByRole('button', { name: /تعديل/ })).toBeInTheDocument();
    });

    it('renders no actions at all for a read-only user', () => {
      setup({ canEdit: false, canDelete: false });

      expect(screen.queryAllByRole('button')).toHaveLength(0);
      expect(screen.getByRole('link')).toBeInTheDocument();
    });
  });

  describe('actions', () => {
    it('asks to edit when the edit button is clicked', async () => {
      const { onEdit, onDelete } = setup();

      await userEvent.click(screen.getByRole('button', { name: /تعديل/ }));

      expect(onEdit).toHaveBeenCalledTimes(1);
      expect(onDelete).not.toHaveBeenCalled();
    });

    it('asks to delete when the delete button is clicked', async () => {
      const { onEdit, onDelete } = setup();

      await userEvent.click(screen.getByRole('button', { name: /حذف/ }));

      expect(onDelete).toHaveBeenCalledTimes(1);
      expect(onEdit).not.toHaveBeenCalled();
    });

    it('does not navigate when an action is used', async () => {
      const { onEdit } = setup();
      const link = screen.getByRole('link');

      expect(link).not.toContainElement(
        screen.getByRole('button', { name: /تعديل/ }),
      );
      await userEvent.click(screen.getByRole('button', { name: /تعديل/ }));
      expect(onEdit).toHaveBeenCalled();
    });
  });
});
