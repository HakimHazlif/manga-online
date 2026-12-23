import { renderInFormik } from '@/__test__/utils/renderInFormik';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsTab from './SettingsTab';

describe('SettingsTab', () => {
  it('lets anyone set the caution flag', async () => {
    const { values } = renderInFormik(<SettingsTab canManageHot={false} />);

    await userEvent.click(screen.getByLabelText('محتوى يتطلب تنبيها'));

    expect(values().caution).toBe(true);
  });

  it('shows the current values', () => {
    renderInFormik(<SettingsTab canManageHot />, { caution: true, hot: true });

    expect(screen.getByLabelText('محتوى يتطلب تنبيها')).toBeChecked();
    expect(screen.getByLabelText(/مانجا رائجة/)).toBeChecked();
  });

  describe('hot (needs manage_hot_manga)', () => {
    it('is hidden from a user without the permission', () => {
      renderInFormik(<SettingsTab canManageHot={false} />);

      expect(screen.queryByLabelText(/مانجا رائجة/)).not.toBeInTheDocument();
    });

    it('is shown, and changeable, with the permission', async () => {
      const { values } = renderInFormik(<SettingsTab canManageHot />);

      await userEvent.click(screen.getByLabelText(/مانجا رائجة/));

      expect(values().hot).toBe(true);
    });
  });
});
