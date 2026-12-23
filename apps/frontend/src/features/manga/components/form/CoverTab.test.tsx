import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CoverDraft } from '../../hooks/useCoverDraft';
import CoverTab from './CoverTab';

const makeDraft = (overrides: Partial<CoverDraft> = {}): CoverDraft => ({
  file: null,
  previewUrl: null,
  removed: false,
  select: jest.fn(),
  remove: jest.fn(),
  undoRemove: jest.fn(),
  ...overrides,
});

const STORED = '/img/manga/one-piece/cover.webp?v=1';

describe('CoverTab', () => {
  describe('a manga without a cover', () => {
    it('invites the user to pick one and offers no removal', () => {
      render(<CoverTab draft={makeDraft()} />);

      expect(screen.getByText('لا يوجد غلاف')).toBeInTheDocument();
      expect(screen.getByText('اختر صورة الغلاف')).toBeInTheDocument();
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('says that only one image is allowed and that it is converted to WebP', () => {
      render(<CoverTab draft={makeDraft()} />);

      expect(screen.getByText(/صورة واحدة فقط/)).toBeInTheDocument();
      expect(screen.getByText(/WebP/)).toBeInTheDocument();
    });
  });

  describe('a manga with a stored cover', () => {
    it('shows it and offers to replace or delete it', () => {
      const draft = makeDraft();
      render(<CoverTab draft={draft} storedCoverUrl={STORED} />);

      expect(
        screen.getByRole('img', { name: 'معاينة الغلاف' }),
      ).toHaveAttribute(
        'src',
        expect.stringContaining('/img/manga/one-piece/cover.webp'),
      );
      expect(screen.getByText('استبدال الغلاف')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /حذف الغلاف/ }),
      ).toBeInTheDocument();
    });

    it('marks the stored cover for removal when delete is pressed', async () => {
      const draft = makeDraft();
      render(<CoverTab draft={draft} storedCoverUrl={STORED} />);

      await userEvent.click(screen.getByRole('button', { name: /حذف الغلاف/ }));

      expect(draft.remove).toHaveBeenCalledWith(true);
    });
  });

  describe('a picked image', () => {
    const file = new File(['x'], 'new-cover.png', { type: 'image/png' });

    it('previews the new image instead of the stored one and shows its name', () => {
      render(
        <CoverTab
          draft={makeDraft({ file, previewUrl: 'blob:new' })}
          storedCoverUrl={STORED}
        />,
      );

      expect(
        screen.getByRole('img', { name: 'معاينة الغلاف' }),
      ).toHaveAttribute('src', 'blob:new');
      expect(screen.getByText('new-cover.png')).toBeInTheDocument();
    });

    it('offers to cancel the picked image, not to delete the cover', async () => {
      const draft = makeDraft({ file, previewUrl: 'blob:new' });
      render(<CoverTab draft={draft} storedCoverUrl={STORED} />);

      expect(
        screen.queryByRole('button', { name: 'حذف الغلاف' }),
      ).not.toBeInTheDocument();
      await userEvent.click(
        screen.getByRole('button', { name: 'إلغاء الصورة المختارة' }),
      );

      expect(draft.remove).toHaveBeenCalledWith(true);
    });

    it('tells the draft there is no stored cover when the manga has none', async () => {
      const draft = makeDraft({ file, previewUrl: 'blob:new' });
      render(<CoverTab draft={draft} />);

      await userEvent.click(
        screen.getByRole('button', { name: 'إلغاء الصورة المختارة' }),
      );

      expect(draft.remove).toHaveBeenCalledWith(false);
    });
  });

  describe('a cover marked for removal', () => {
    it('shows no image, warns that it will be deleted, and offers to undo', async () => {
      const draft = makeDraft({ removed: true });
      render(<CoverTab draft={draft} storedCoverUrl={STORED} />);

      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(screen.getByText('سيُحذف الغلاف عند الحفظ')).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: /حذف الغلاف/ }),
      ).not.toBeInTheDocument();

      await userEvent.click(
        screen.getByRole('button', { name: /تراجع عن الحذف/ }),
      );

      expect(draft.undoRemove).toHaveBeenCalled();
    });
  });

  describe('choosing a file', () => {
    it('only accepts the image types the backend accepts', () => {
      render(<CoverTab draft={makeDraft()} />);

      expect(screen.getByLabelText(/اختر صورة الغلاف/)).toHaveAttribute(
        'accept',
        'image/jpeg,image/png,image/webp',
      );
    });

    it('is not multiple: a manga has one cover', () => {
      render(<CoverTab draft={makeDraft()} />);

      expect(screen.getByLabelText(/اختر صورة الغلاف/)).not.toHaveAttribute(
        'multiple',
      );
    });

    it('hands the picked file to the draft', async () => {
      const draft = makeDraft();
      render(<CoverTab draft={draft} />);
      const file = new File(['x'], 'cover.png', { type: 'image/png' });

      await userEvent.upload(screen.getByLabelText(/اختر صورة الغلاف/), file);

      expect(draft.select).toHaveBeenCalledTimes(1);
      const picked = (draft.select as jest.Mock).mock.calls[0][0] as FileList;
      expect(picked[0]).toBe(file);
    });

    it('hands a dropped file to the draft', () => {
      const draft = makeDraft();
      render(<CoverTab draft={draft} />);
      const file = new File(['x'], 'cover.png', { type: 'image/png' });
      const zone = screen.getByText('اختر صورة الغلاف').closest('label')!;

      fireEvent.drop(zone, {
        dataTransfer: { files: [file], types: ['Files'] },
      });

      expect(draft.select).toHaveBeenCalledWith([file]);
    });

    it('ignores drops and disables the controls while the form is saving', () => {
      const draft = makeDraft();
      render(<CoverTab draft={draft} disabled storedCoverUrl={STORED} />);
      const file = new File(['x'], 'cover.png', { type: 'image/png' });
      const zone = screen.getByText('استبدال الغلاف').closest('label')!;

      fireEvent.drop(zone, {
        dataTransfer: { files: [file], types: ['Files'] },
      });

      expect(draft.select).not.toHaveBeenCalled();
      expect(screen.getByLabelText(/استبدال الغلاف/)).toBeDisabled();
      expect(screen.getByRole('button', { name: /حذف الغلاف/ })).toBeDisabled();
    });
  });
});
