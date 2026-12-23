import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import DebouncedInput from './DebouncedInput';
import ListControls from './ListControls';
import SelectField from './SelectField';
import SortControl from './SortControl';

describe('DebouncedInput', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const type = async (text: string) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.type(screen.getByLabelText('المؤلف'), text);
  };

  it('shows the committed value', () => {
    render(
      <DebouncedInput id="a" label="المؤلف" value="Oda" onCommit={jest.fn()} />,
    );

    expect(screen.getByLabelText('المؤلف')).toHaveValue('Oda');
  });

  it('reports the value once typing pauses, not on every key', async () => {
    const onCommit = jest.fn();
    render(
      <DebouncedInput id="a" label="المؤلف" value="" onCommit={onCommit} />,
    );

    await type('Oda');
    expect(onCommit).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(400));

    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith('Oda');
  });

  it('follows a value changed from outside, such as the reset button', () => {
    const { rerender } = render(
      <DebouncedInput id="a" label="المؤلف" value="Oda" onCommit={jest.fn()} />,
    );

    rerender(
      <DebouncedInput id="a" label="المؤلف" value="" onCommit={jest.fn()} />,
    );

    expect(screen.getByLabelText('المؤلف')).toHaveValue('');
  });

  it('keeps what the user typed while the address catches up with an earlier commit', async () => {
    const Harness = () => {
      const [value, setValue] = useState('');
      return (
        <DebouncedInput
          id="a"
          label="المؤلف"
          value={value}
          onCommit={setValue}
        />
      );
    };
    render(<Harness />);

    await type('ab');
    act(() => jest.advanceTimersByTime(400));
    await type('c');

    expect(screen.getByLabelText('المؤلف')).toHaveValue('abc');
  });

  it('can be disabled', () => {
    render(
      <DebouncedInput
        id="a"
        label="المؤلف"
        value=""
        disabled
        onCommit={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('المؤلف')).toBeDisabled();
  });

  it('does not report after it is gone', async () => {
    const onCommit = jest.fn();
    const { unmount } = render(
      <DebouncedInput id="a" label="المؤلف" value="" onCommit={onCommit} />,
    );
    await type('Oda');

    unmount();
    act(() => jest.advanceTimersByTime(1000));

    expect(onCommit).not.toHaveBeenCalled();
  });
});

describe('SelectField', () => {
  const options = [
    { value: 's1', label: 'مستمر' },
    { value: 's2', label: 'مكتمل' },
  ];

  it('offers "all" and the options, with the value selected', () => {
    render(
      <SelectField
        id="s"
        label="الحالة"
        value="s2"
        options={options}
        onChange={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('الحالة')).toHaveValue('s2');
    expect(
      screen.getAllByRole('option').map((option) => option.textContent),
    ).toEqual(['الكل', 'مستمر', 'مكتمل']);
  });

  it('reports the chosen value, and "" for all', async () => {
    const onChange = jest.fn();
    render(
      <SelectField
        id="s"
        label="الحالة"
        value="s1"
        options={options}
        onChange={onChange}
      />,
    );

    await userEvent.selectOptions(screen.getByLabelText('الحالة'), 's2');
    await userEvent.selectOptions(screen.getByLabelText('الحالة'), 'الكل');

    expect(onChange).toHaveBeenNthCalledWith(1, 's2');
    expect(onChange).toHaveBeenNthCalledWith(2, '');
  });

  it('can be given another label for the empty option', () => {
    render(
      <SelectField
        id="s"
        label="صاحب الفصل"
        value=""
        options={options}
        allLabel="الجميع"
        onChange={jest.fn()}
      />,
    );

    expect(screen.getByRole('option', { name: 'الجميع' })).toBeInTheDocument();
  });
});

describe('SortControl', () => {
  const options = [
    { value: 'views', label: 'المشاهدات' },
    { value: 'createdAt', label: 'تاريخ الإضافة' },
  ] as const;

  it('shows the field and the direction', () => {
    render(
      <SortControl
        id="o"
        options={options}
        sortBy="views"
        sortOrder="DESC"
        onChange={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('ترتيب حسب')).toHaveValue('views');
    expect(
      screen.getByRole('button', { name: 'ترتيب تنازلي' }),
    ).toBeInTheDocument();
  });

  it('changes the field and keeps the direction', async () => {
    const onChange = jest.fn();
    render(
      <SortControl
        id="o"
        options={options}
        sortBy="views"
        sortOrder="ASC"
        onChange={onChange}
      />,
    );

    await userEvent.selectOptions(
      screen.getByLabelText('ترتيب حسب'),
      'createdAt',
    );

    expect(onChange).toHaveBeenCalledWith('createdAt', 'ASC');
  });

  it('flips the direction and keeps the field', async () => {
    const onChange = jest.fn();
    render(
      <SortControl
        id="o"
        options={options}
        sortBy="views"
        sortOrder="DESC"
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'ترتيب تنازلي' }));

    expect(onChange).toHaveBeenCalledWith('views', 'ASC');
  });
});

describe('ListControls', () => {
  it('is a search region holding the fields', () => {
    render(
      <ListControls label="بحث وتصفية" activeCount={0} onReset={jest.fn()}>
        <input aria-label="حقل" />
      </ListControls>,
    );

    expect(
      within(screen.getByRole('search', { name: 'بحث وتصفية' })).getByRole(
        'textbox',
        { name: 'حقل' },
      ),
    ).toBeInTheDocument();
  });

  it('has no reset button while no filter is on', () => {
    render(
      <ListControls label="بحث وتصفية" activeCount={0} onReset={jest.fn()}>
        <span />
      </ListControls>,
    );

    expect(
      screen.queryByRole('button', { name: 'إعادة التعيين' }),
    ).not.toBeInTheDocument();
  });

  it('shows how many filters are on, with a reset button that works', async () => {
    const onReset = jest.fn();
    render(
      <ListControls label="بحث وتصفية" activeCount={2} onReset={onReset}>
        <span />
      </ListControls>,
    );

    expect(screen.getByText(/عدد عوامل التصفية المفعلة/)).toHaveTextContent(
      '2',
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'إعادة التعيين' }),
    );

    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('does not reload the page when the form is submitted with Enter', async () => {
    render(
      <ListControls label="بحث وتصفية" activeCount={0} onReset={jest.fn()}>
        <input aria-label="حقل" />
      </ListControls>,
    );

    const event = new Event('submit', { bubbles: true, cancelable: true });
    screen.getByRole('search').dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });
});
