import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeImageFile } from '@/__test__/utils/chapterDashboard';
import { PageDraft } from '../types/chapterManagement';
import PagesEditor from './PagesEditor';

const stored = (id: string): PageDraft => ({
  key: id,
  kind: 'existing',
  id,
  src: `/img/${id}.webp`,
});
const fresh = (key: string): PageDraft => ({
  key,
  kind: 'new',
  file: makeImageFile(`${key}.png`),
  src: `blob:${key}`,
});

const setup = (
  props: Partial<React.ComponentProps<typeof PagesEditor>> = {},
) => {
  const handlers = { onAdd: jest.fn(), onRemove: jest.fn(), onMove: jest.fn() };
  const view = render(<PagesEditor pages={[]} {...handlers} {...props} />);
  return { ...handlers, ...view };
};

const fileInput = (container: HTMLElement) =>
  container.querySelector('input[type="file"]') as HTMLInputElement;

describe('PagesEditor', () => {
  describe('representing pages', () => {
    it('shows the page count and no list when there are no pages', () => {
      setup();

      expect(screen.getByText('(0)')).toBeInTheDocument();
      expect(screen.queryByRole('list')).toBeNull();
    });

    it('lists the pages in order, numbered from 1 with no gaps', () => {
      setup({ pages: [stored('a'), fresh('n1'), stored('b')] });

      const items = screen.getAllByRole('listitem');
      expect(items).toHaveLength(3);
      expect(screen.getByText('(3)')).toBeInTheDocument();
      items.forEach((item, index) => {
        expect(within(item).getByRole('img')).toHaveAttribute(
          'alt',
          `الصفحة ${index + 1}`,
        );
      });
    });

    it('previews each page from its own source', () => {
      setup({ pages: [stored('a'), fresh('n1')] });

      const [first, second] = screen.getAllByRole('img');
      expect(first).toHaveAttribute('src', '/img/a.webp');
      expect(second).toHaveAttribute('src', 'blob:n1');
    });

    it('marks only the not-yet-saved pages as new', () => {
      setup({ pages: [stored('a'), fresh('n1')] });

      const [first, second] = screen.getAllByRole('listitem');
      expect(within(first).queryByText('جديدة')).toBeNull();
      expect(within(second).getByText('جديدة')).toBeInTheDocument();
    });

    it('lazy-loads page previews', () => {
      setup({ pages: [stored('a')] });

      expect(screen.getByRole('img')).toHaveAttribute('loading', 'lazy');
    });
  });

  describe('adding pages', () => {
    it('accepts only the image types the server accepts', () => {
      const { container } = setup();

      expect(fileInput(container)).toHaveAttribute(
        'accept',
        'image/jpeg,image/png,image/webp',
      );
      expect(fileInput(container)).toHaveAttribute('multiple');
    });

    it('passes the chosen files up and lets the same files be chosen again', async () => {
      const { container, onAdd } = setup();
      const files = [makeImageFile('1.png'), makeImageFile('2.png')];

      await userEvent.upload(fileInput(container), files);

      expect(onAdd).toHaveBeenCalledTimes(1);
      expect(Array.from(onAdd.mock.calls[0][0])).toEqual(files);
      expect(fileInput(container).value).toBe('');
    });

    it('adds files dropped on the drop zone', () => {
      const { onAdd } = setup();
      const files = [makeImageFile('1.png')];
      const zone = screen.getByText('أضف صور الصفحات').closest('label')!;

      fireEvent.drop(zone, {
        dataTransfer: { files, types: ['Files'] },
      });

      expect(onAdd).toHaveBeenCalledWith(files);
    });

    it('highlights the drop zone while files are dragged over it', () => {
      setup();
      const zone = screen.getByText('أضف صور الصفحات').closest('label')!;

      fireEvent.dragOver(zone, { dataTransfer: { types: ['Files'] } });
      expect(zone).toHaveClass('border-primary-500');

      fireEvent.dragLeave(zone);
      expect(zone).not.toHaveClass('border-primary-500');
    });

    it('does not treat dragging a page as dragging files', () => {
      setup();
      const zone = screen.getByText('أضف صور الصفحات').closest('label')!;

      fireEvent.dragOver(zone, { dataTransfer: { types: ['text/plain'] } });

      expect(zone).not.toHaveClass('border-primary-500');
    });

    it('also accepts files dropped on a page', () => {
      const { onAdd, onMove } = setup({ pages: [stored('a')] });
      const files = [makeImageFile('1.png')];

      fireEvent.drop(screen.getByRole('listitem'), {
        dataTransfer: { files, types: ['Files'] },
      });

      expect(onAdd).toHaveBeenCalledWith(files);
      expect(onMove).not.toHaveBeenCalled();
    });
  });

  describe('reordering and removing', () => {
    const pages = [stored('a'), stored('b'), stored('c')];

    it('disables moving the first page forward and the last page back', () => {
      setup({ pages });

      expect(
        screen.getByRole('button', { name: 'نقل الصفحة 1 إلى الأمام' }),
      ).toBeDisabled();
      expect(
        screen.getByRole('button', { name: 'نقل الصفحة 3 إلى الخلف' }),
      ).toBeDisabled();
      expect(
        screen.getByRole('button', { name: 'نقل الصفحة 2 إلى الأمام' }),
      ).toBeEnabled();
      expect(
        screen.getByRole('button', { name: 'نقل الصفحة 2 إلى الخلف' }),
      ).toBeEnabled();
    });

    it('moves a page one step with the arrow buttons', async () => {
      const { onMove } = setup({ pages });

      await userEvent.click(
        screen.getByRole('button', { name: 'نقل الصفحة 2 إلى الأمام' }),
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'نقل الصفحة 2 إلى الخلف' }),
      );

      expect(onMove).toHaveBeenNthCalledWith(1, 1, 0);
      expect(onMove).toHaveBeenNthCalledWith(2, 1, 2);
    });

    it('moves a page by dragging it onto another', () => {
      const { onMove } = setup({ pages });
      const [first, , third] = screen.getAllByRole('listitem');

      fireEvent.dragStart(first);
      fireEvent.drop(third, { dataTransfer: { files: [], types: [] } });

      expect(onMove).toHaveBeenCalledWith(0, 2);
    });

    it('ignores a drop when no page is being dragged', () => {
      const { onMove, onAdd } = setup({ pages });

      fireEvent.drop(screen.getAllByRole('listitem')[1], {
        dataTransfer: { files: [], types: [] },
      });

      expect(onMove).not.toHaveBeenCalled();
      expect(onAdd).not.toHaveBeenCalled();
    });

    it('removes a page by its key', async () => {
      const { onRemove } = setup({ pages });

      await userEvent.click(
        screen.getByRole('button', { name: 'إزالة الصفحة 2' }),
      );

      expect(onRemove).toHaveBeenCalledWith('b');
    });
  });

  describe('state', () => {
    it('shows an error under the drop zone as an alert', () => {
      setup({ error: 'أضف صفحة واحدة على الأقل' });

      expect(screen.getByRole('alert')).toHaveTextContent(
        'أضف صفحة واحدة على الأقل',
      );
    });

    it('shows no alert without an error', () => {
      setup();

      expect(screen.queryByRole('alert')).toBeNull();
    });

    it('is not editable while a save is running', () => {
      const { container, onAdd } = setup({
        pages: [stored('a'), stored('b')],
        disabled: true,
      });

      expect(container.querySelector('fieldset')).toBeDisabled();
      screen
        .getAllByRole('listitem')
        .forEach((item) => expect(item).toHaveAttribute('draggable', 'false'));

      const zone = screen.getByText('أضف صور الصفحات').closest('label')!;
      fireEvent.drop(zone, {
        dataTransfer: { files: [makeImageFile('1.png')], types: ['Files'] },
      });
      expect(onAdd).not.toHaveBeenCalled();
    });

    it('is draggable when editable', () => {
      setup({ pages: [stored('a')] });

      expect(screen.getByRole('listitem')).toHaveAttribute('draggable', 'true');
    });
  });
});
