import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { fakeManagedUser } from '@/__test__/utils/fakeManagedUser';
import { USER_STATUS_HINTS, USER_STATUS_LABELS } from '../enums/user.enum';
import { UserStatus } from '@manga-online/contracts';
import UserStatusDialog from './UserStatusDialog';

const setup = (
  status: UserStatus = UserStatus.active,
  props: Partial<Parameters<typeof UserStatusDialog>[0]> = {},
) => {
  const onClose = jest.fn();
  const onSave = jest.fn();

  render(
    <UserStatusDialog
      user={fakeManagedUser({ username: 'reader', status })}
      isSaving={false}
      onClose={onClose}
      onSave={onSave}
      {...props}
    />,
  );

  return { onClose, onSave };
};

const radio = (status: UserStatus) =>
  screen.getByRole<HTMLInputElement>('radio', {
    name: new RegExp(USER_STATUS_LABELS[status]),
  });

const saveButton = () => screen.getByRole('button', { name: 'حفظ' });

describe('UserStatusDialog: what it shows', () => {
  test('is a modal dialog named after the user', () => {
    setup();

    const dialog = screen.getByRole('dialog', { name: /reader/ });

    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName(/تغيير حالة/);
  });

  test('offers every status once, each with its explanation', () => {
    setup();

    expect(screen.getAllByRole('radio')).toHaveLength(
      Object.values(UserStatus).length,
    );

    for (const status of Object.values(UserStatus))
      expect(screen.getByText(USER_STATUS_HINTS[status])).toBeInTheDocument();
  });

  test.each(Object.values(UserStatus))(
    'starts on the current status "%s" and on that one only',
    (current) => {
      setup(current);

      for (const status of Object.values(UserStatus))
        expect(radio(status).checked).toBe(status === current);
    },
  );

  test('puts the focus inside the dialog on the current status', () => {
    setup(UserStatus.banned);

    expect(radio(UserStatus.banned)).toHaveFocus();
  });
});

describe('UserStatusDialog: choosing and saving', () => {
  test('cannot save while the status is unchanged', () => {
    setup(UserStatus.active);

    expect(saveButton()).toBeDisabled();
  });

  test('can save once another status is chosen', async () => {
    setup(UserStatus.active);

    await userEvent.click(radio(UserStatus.banned));

    expect(saveButton()).toBeEnabled();
  });

  test('cannot save again after going back to the current status', async () => {
    setup(UserStatus.active);

    await userEvent.click(radio(UserStatus.banned));
    await userEvent.click(radio(UserStatus.active));

    expect(saveButton()).toBeDisabled();
  });

  test.each([
    [UserStatus.active, UserStatus.banned],
    [UserStatus.active, UserStatus.inactive],
    [UserStatus.banned, UserStatus.active],
    [UserStatus.inactive, UserStatus.banned],
  ])('saves the new status when going from %s to %s', async (from, to) => {
    const { onSave } = setup(from);

    await userEvent.click(radio(to));
    await userEvent.click(saveButton());

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(to);
  });

  test('saves nothing when the form is submitted with the status unchanged', () => {
    const { onSave } = setup(UserStatus.active);

    fireEvent.submit(screen.getByRole('dialog'));

    expect(onSave).not.toHaveBeenCalled();
  });

  test('saves with the keyboard: arrow to a status, then Enter', async () => {
    const { onSave } = setup(UserStatus.active);

    // focus is already on the current status
    await userEvent.keyboard('{ArrowDown}');
    const chosen = Object.values(UserStatus).find((s) => radio(s).checked);
    await userEvent.keyboard('{Enter}');

    expect(chosen).not.toBe(UserStatus.active);
    expect(onSave).toHaveBeenCalledWith(chosen);
  });
});

describe('UserStatusDialog: while saving', () => {
  test('replaces the label with a spinner and disables the submit button', () => {
    setup(UserStatus.active, { isSaving: true });

    expect(screen.getByRole('status', { name: 'loading' })).toBeInTheDocument();
    expect(screen.queryByText('حفظ')).not.toBeInTheDocument();

    const submit = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('type') === 'submit');

    expect(submit).toBeDisabled();
  });

  test('never sends a second save, even if the form is submitted anyway', () => {
    const { onSave } = setup(UserStatus.active, { isSaving: true });

    fireEvent.click(radio(UserStatus.banned));
    fireEvent.submit(screen.getByRole('dialog'));

    expect(onSave).not.toHaveBeenCalled();
  });

  test('can still be cancelled', async () => {
    const { onClose } = setup(UserStatus.active, { isSaving: true });

    await userEvent.click(screen.getByRole('button', { name: 'إلغاء' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('UserStatusDialog: leaving', () => {
  test('closes with the cancel button, saving nothing', async () => {
    const { onClose, onSave } = setup();

    await userEvent.click(radio(UserStatus.banned));
    await userEvent.click(screen.getByRole('button', { name: 'إلغاء' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  });

  test('closes with Escape, saving nothing', async () => {
    const { onClose, onSave } = setup();

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  });

  test('closes when the dimmed background is clicked', async () => {
    const { onClose } = setup();
    const backdrop = screen.getByRole('dialog').closest('[style]')!;

    await userEvent.click(backdrop);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('stays open when the dialog itself is clicked', async () => {
    const { onClose } = setup();

    await userEvent.click(screen.getByRole('heading'));

    expect(onClose).not.toHaveBeenCalled();
  });
});
