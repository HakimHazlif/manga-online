import ThemeToggle from './ThemeToggle';
import { fireEvent, screen, waitFor } from '@testing-library/dom';
import { ThemeStatus } from '@/features/user/enums/user.enum';
import { renderWithProviders } from '@/__test__/utils/renderWithProviders';

import '@testing-library/jest-dom';

beforeEach(() => {
  (global.fetch as jest.Mock).mockClear();
  localStorage.clear();
});

describe('test ThemeToggle component', () => {
  test('Show the default theme', async () => {
    renderWithProviders(<ThemeToggle.Compact />);
    const toggle = screen.getByTestId('theme-toggle');
    const darkIcon = await screen.findByTestId('dark-mode-icon');
    expect(toggle).toBeInTheDocument();
    expect(darkIcon).toBeInTheDocument();
  });

  test('Toggle the theme by guest', async () => {
    renderWithProviders(<ThemeToggle.Compact />);
    const toggle = screen.getByTestId('theme-toggle');

    fireEvent.click(toggle);

    expect(toggle).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByTestId('dark-mode-icon')).not.toBeInTheDocument();
      expect(screen.queryByTestId('light-mode-icon')).toBeInTheDocument();
    });
  });

  test('Toggle the theme by user', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        status: 'success',
        data: {
          id: '1',
          username: 'Adam',
          theme: ThemeStatus.Light,
        },
      }),
    });

    const { store } = renderWithProviders(<ThemeToggle.Compact />, {
      initialState: {
        isLoggedIn: true,
      },
    });

    const toggle = screen.getByTestId('theme-toggle');

    fireEvent.click(toggle);

    expect(toggle).toBeInTheDocument();

    await waitFor(() => {
      expect(store.getState().user.status).toBe('succeeded');
      expect(screen.queryByTestId('dark-mode-icon')).not.toBeInTheDocument();
      expect(screen.queryByTestId('light-mode-icon')).toBeInTheDocument();
    });
  });

  test('Toggle the theme by user is failed', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ status: 'fail' }),
    });

    const { store } = renderWithProviders(<ThemeToggle.Compact />, {
      initialState: {
        isLoggedIn: true,
      },
    });

    const toggle = screen.getByTestId('theme-toggle');

    fireEvent.click(toggle);

    expect(toggle).toBeInTheDocument();

    await waitFor(() => {
      expect(store.getState().user.status).toBe('failed');
      expect(screen.queryByTestId('dark-mode-icon')).toBeInTheDocument();
      expect(screen.queryByTestId('light-mode-icon')).not.toBeInTheDocument();
    });
  });
});
