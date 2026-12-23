import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import DialogTabs, { DialogTab, panelId, tabId } from './DialogTabs';

type Id = 'one' | 'two' | 'three';

const TABS: DialogTab<Id>[] = [
  { id: 'one', label: 'الأول' },
  { id: 'two', label: 'الثاني' },
  { id: 'three', label: 'الثالث' },
];

/** The tabs with the state a dialog would hold. */
const Harness = ({
  tabs = TABS,
  initial = 'one',
}: {
  tabs?: DialogTab<Id>[];
  initial?: Id;
}) => {
  const [active, setActive] = useState<Id>(initial);
  return (
    <DialogTabs tabs={tabs} active={active} onChange={setActive} idPrefix="t" />
  );
};

describe('DialogTabs', () => {
  it('is a tab list whose tabs are labelled and linked to their panels', () => {
    render(<Harness />);

    expect(screen.getByRole('tablist')).toBeInTheDocument();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      'الأول',
      'الثاني',
      'الثالث',
    ]);
    expect(tabs[1]).toHaveAttribute('id', tabId('t', 'two'));
    expect(tabs[1]).toHaveAttribute('aria-controls', panelId('t', 'two'));
  });

  it('marks only the active tab as selected and focusable by Tab', () => {
    render(<Harness initial="two" />);

    const [one, two, three] = screen.getAllByRole('tab');
    expect(two).toHaveAttribute('aria-selected', 'true');
    expect(one).toHaveAttribute('aria-selected', 'false');
    expect(three).toHaveAttribute('aria-selected', 'false');
    expect(two).toHaveAttribute('tabindex', '0');
    expect(one).toHaveAttribute('tabindex', '-1');
  });

  it('never submits the form it sits in (tabs are type="button")', () => {
    render(<Harness />);

    screen
      .getAllByRole('tab')
      .forEach((tab) => expect(tab).toHaveAttribute('type', 'button'));
  });

  it('selects a tab on click', async () => {
    render(<Harness />);

    await userEvent.click(screen.getByRole('tab', { name: 'الثالث' }));

    expect(screen.getByRole('tab', { name: 'الثالث' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  describe('keyboard (right-to-left layout)', () => {
    it('ArrowLeft goes to the next tab and ArrowRight to the previous one', async () => {
      const user = userEvent.setup();
      render(<Harness />);
      screen.getByRole('tab', { name: 'الأول' }).focus();

      await user.keyboard('{ArrowLeft}');
      expect(screen.getByRole('tab', { name: 'الثاني' })).toHaveFocus();
      expect(screen.getByRole('tab', { name: 'الثاني' })).toHaveAttribute(
        'aria-selected',
        'true',
      );

      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'الأول' })).toHaveFocus();
    });

    it('wraps around at both ends', async () => {
      const user = userEvent.setup();
      render(<Harness />);
      screen.getByRole('tab', { name: 'الأول' }).focus();

      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'الثالث' })).toHaveFocus();

      await user.keyboard('{ArrowLeft}');
      expect(screen.getByRole('tab', { name: 'الأول' })).toHaveFocus();
    });

    it('Home and End jump to the first and last tab', async () => {
      const user = userEvent.setup();
      render(<Harness initial="two" />);
      screen.getByRole('tab', { name: 'الثاني' }).focus();

      await user.keyboard('{End}');
      expect(screen.getByRole('tab', { name: 'الثالث' })).toHaveFocus();

      await user.keyboard('{Home}');
      expect(screen.getByRole('tab', { name: 'الأول' })).toHaveFocus();
    });
  });

  describe('error marker', () => {
    it('flags a tab that holds errors, visibly and for screen readers', () => {
      render(
        <Harness tabs={[TABS[0], { ...TABS[1], hasError: true }, TABS[2]]} />,
      );

      expect(
        screen.getByRole('tab', { name: /الثاني.*يحتوي على أخطاء/ }),
      ).toBeInTheDocument();
      expect(screen.getAllByText('(يحتوي على أخطاء)')).toHaveLength(1);
    });

    it('shows no marker when no tab has errors', () => {
      render(<Harness />);

      expect(screen.queryByText('(يحتوي على أخطاء)')).not.toBeInTheDocument();
    });
  });
});
