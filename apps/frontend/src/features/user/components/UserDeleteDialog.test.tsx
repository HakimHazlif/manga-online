import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { fakeManagedUser } from '@/__test__/utils/fakeManagedUser';
import UserDeleteDialog from './UserDeleteDialog';

const setup = (
  username = 'reader',
  props: Partial<Parameters<typeof UserDeleteDialog>[0]> = {},
) => {
  const onClose = jest.fn();
  const onDelete = jest.fn();

  render(
    <UserDeleteDialog
      user={fakeManagedUser({ username })}
      isDeleting={false}
      onClose={onClose}
      onDelete={onDelete}
      {...props}
    />,
  );

  return { onClose, onDelete };
};

const confirmInput = () => screen.getByLabelText('اكتب اسم المستخدم للتأكيد');
const deleteButton = () => screen.getByRole('button', { name: 'حذف' });

describe('UserDeleteDialog: what it shows', () => {
  test('is a modal alert dialog that names the user and says it is permanent', () => {
    setup();

    const dialog = screen.getByRole('alertdialog', { name: /reader/ });

    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveTextContent(/نهائياً/);
    expect(dialog).toHaveTextContent(/لا يمكن التراجع/);
  });

  test('points to banning as the alternative for users who own content', () => {
    setup();

    expect(screen.getByRole('alertdialog')).toHaveTextContent(/الحظر/);
  });

  test('has an empty, focused confirmation box that does not autofill', () => {
    setup();

    expect(confirmInput()).toHaveValue('');
    expect(confirmInput()).toHaveFocus();
    expect(confirmInput()).toHaveAttribute('autocomplete', 'off');
  });
});

describe('UserDeleteDialog: the typed confirmation', () => {
  test('cannot delete before anything is typed', () => {
    setup();

    expect(deleteButton()).toBeDisabled();
  });

  test.each(['rea', 'reader ', ' reader', 'Reader', 'READER', 'readers'])(
    'cannot delete when "%s" is typed instead of "reader"',
    async (typed) => {
      const { onDelete } = setup('reader');

      await userEvent.type(confirmInput(), typed);

      expect(deleteButton()).toBeDisabled();

      fireEvent.submit(screen.getByRole('alertdialog'));
      expect(onDelete).not.toHaveBeenCalled();
    },
  );

  test('can delete once the exact username is typed', async () => {
    setup('reader');

    await userEvent.type(confirmInput(), 'reader');

    expect(deleteButton()).toBeEnabled();
  });

  test('is disabled again if the text is changed afterwards', async () => {
    setup('reader');

    await userEvent.type(confirmInput(), 'reader');
    await userEvent.type(confirmInput(), 'x');

    expect(deleteButton()).toBeDisabled();
  });

  test('works for names with spaces, symbols and non-latin letters', async () => {
    setup('محمد علي_99');

    await userEvent.type(confirmInput(), 'محمد علي_99');

    expect(deleteButton()).toBeEnabled();
  });

  test('deletes exactly once on click', async () => {
    const { onDelete } = setup('reader');

    await userEvent.type(confirmInput(), 'reader');
    await userEvent.click(deleteButton());

    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  test('deletes with Enter from the confirmation box', async () => {
    const { onDelete } = setup('reader');

    await userEvent.type(confirmInput(), 'reader{Enter}');

    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  test('does not delete with Enter when the text does not match', async () => {
    const { onDelete } = setup('reader');

    await userEvent.type(confirmInput(), 'reade{Enter}');

    expect(onDelete).not.toHaveBeenCalled();
  });
});

describe('UserDeleteDialog: while deleting', () => {
  test('shows a spinner instead of the label, and the button is disabled', async () => {
    setup('reader', { isDeleting: true });
    await userEvent.type(confirmInput(), 'reader');

    expect(screen.getByRole('status', { name: 'loading' })).toBeInTheDocument();

    const submit = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('type') === 'submit');

    expect(submit).toBeDisabled();
  });

  test('never sends a second deletion, even if the form is submitted anyway', async () => {
    const { onDelete } = setup('reader', { isDeleting: true });

    await userEvent.type(confirmInput(), 'reader');
    fireEvent.submit(screen.getByRole('alertdialog'));

    expect(onDelete).not.toHaveBeenCalled();
  });

  test('can still be cancelled', async () => {
    const { onClose } = setup('reader', { isDeleting: true });

    await userEvent.click(screen.getByRole('button', { name: 'إلغاء' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('UserDeleteDialog: leaving', () => {
  test('closes with the cancel button, deleting nothing', async () => {
    const { onClose, onDelete } = setup('reader');

    await userEvent.type(confirmInput(), 'reader');
    await userEvent.click(screen.getByRole('button', { name: 'إلغاء' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });

  test('closes with Escape, deleting nothing', async () => {
    const { onClose, onDelete } = setup('reader');

    await userEvent.type(confirmInput(), 'reader');
    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });

  test('closes when the dimmed background is clicked, deleting nothing', async () => {
    const { onClose, onDelete } = setup('reader');
    const backdrop = screen.getByRole('alertdialog').closest('[style]')!;

    await userEvent.click(backdrop);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });
});
