import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import UsersFilters from './UsersFilters';
import { USER_STATUS_LABELS } from '../enums/user.enum';
import { UserStatus } from '@manga-online/contracts';

const setup = (props: Partial<Parameters<typeof UsersFilters>[0]> = {}) => {
  const onSearchChange = jest.fn();
  const onStatusChange = jest.fn();

  render(
    <UsersFilters
      search=""
      status=""
      onSearchChange={onSearchChange}
      onStatusChange={onStatusChange}
      {...props}
    />,
  );

  return { onSearchChange, onStatusChange };
};

describe('UsersFilters', () => {
  test('is a labelled search region with a labelled text box and a labelled select', () => {
    setup();

    expect(screen.getByRole('search')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'بحث' })).toBeInTheDocument();
    expect(
      screen.getByRole('combobox', { name: 'الحالة' }),
    ).toBeInTheDocument();
  });

  test('shows the values it is given', () => {
    setup({ search: 'sara', status: UserStatus.banned });

    expect(screen.getByRole('searchbox')).toHaveValue('sara');
    expect(screen.getByRole('combobox')).toHaveValue('banned');
  });

  test('offers "all" first, then exactly one option per status', () => {
    setup();

    const options = screen.getAllByRole('option').map((o) => o.textContent);

    expect(options).toEqual([
      'الكل',
      ...Object.values(UserStatus).map((s) => USER_STATUS_LABELS[s]),
    ]);
  });

  test('reports each typed character of the search', async () => {
    const { onSearchChange } = setup();

    await userEvent.type(screen.getByRole('searchbox'), 'ab');

    expect(onSearchChange.mock.calls.map(([v]) => v)).toEqual(['a', 'b']);
  });

  test('reports the chosen status as the enum value', async () => {
    const { onStatusChange } = setup();

    await userEvent.selectOptions(
      screen.getByRole('combobox'),
      USER_STATUS_LABELS[UserStatus.inactive],
    );

    expect(onStatusChange).toHaveBeenCalledWith(UserStatus.inactive);
  });

  test('reports an empty status when "all" is chosen again', async () => {
    const { onStatusChange } = setup({ status: UserStatus.banned });

    await userEvent.selectOptions(screen.getByRole('combobox'), 'الكل');

    expect(onStatusChange).toHaveBeenCalledWith('');
  });

  test('never reports a status the enum does not know', () => {
    const { onStatusChange } = setup();
    const select = screen.getByRole('combobox') as HTMLSelectElement;

    // a tampered DOM value must not travel to the request
    const tampered = document.createElement('option');
    tampered.value = 'superuser';
    select.appendChild(tampered);
    fireEvent.change(select, { target: { value: 'superuser' } });

    expect(onStatusChange).toHaveBeenCalledTimes(1);
    expect(onStatusChange).toHaveBeenCalledWith('');
  });

  test('does not submit the page when the form is submitted (Enter)', () => {
    setup();

    // fireEvent returns false when the event's default action was prevented
    expect(fireEvent.submit(screen.getByRole('search'))).toBe(false);
  });

  test('limits the search text length', () => {
    setup();

    expect(screen.getByRole('searchbox')).toHaveAttribute('maxlength', '150');
  });
});
