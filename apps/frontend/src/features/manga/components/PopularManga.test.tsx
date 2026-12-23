import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import PopularManga from './PopularManga';
import { mangaListTest } from '@/__test__/utils/fakeManga';

describe('PopularManga render test', () => {
  it('Should render PopularManga component with the first manga item', () => {
    render(<PopularManga manga={mangaListTest} />);

    expect(screen.getByTestId('manga-cover')).toHaveAttribute(
      'alt',
      'One Piece cover',
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'One Piece',
    );
    expect(screen.getByText('ون بيس')).toBeInTheDocument();
    const listItems = screen.getAllByRole('listitem');
    expect(listItems).toHaveLength(2);
    listItems.forEach((item, i) => {
      expect(item).toHaveTextContent(
        mangaListTest[0].categories?.[i]?.name || '',
      );
    });

    const dotButtons = screen.queryAllByTestId('dot-button');
    expect(dotButtons).toHaveLength(mangaListTest.length);
    expect(dotButtons[0]).toHaveClass('bg-primary-400 w-5');
    const arrowButtons = screen.getAllByTestId('arrow-button');
    // One pair for small screens and one for larger screens
    expect(arrowButtons).toHaveLength(4);
  });

  it('Should clicking on the next button render the second manga item', async () => {
    render(<PopularManga manga={mangaListTest} />);

    const arrowButtons = screen.getAllByTestId('arrow-button');
    const dotButtons = screen.queryAllByTestId('dot-button');

    fireEvent.click(arrowButtons[1]);

    await waitFor(() => {
      expect(screen.getByTestId('manga-cover')).toHaveAttribute(
        'alt',
        'Naruto cover',
      );
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
        'Naruto',
      );
      expect(screen.getByText('ناروتو')).toBeInTheDocument();
      const listItems = screen.getAllByRole('listitem');
      expect(listItems).toHaveLength(3);
      listItems.forEach((item, i) => {
        expect(item).toHaveTextContent(
          mangaListTest[1].categories?.[i]?.name || '',
        );
      });

      expect(dotButtons[1]).toHaveClass('bg-primary-400 w-5');
    });
  });

  it('Should clicking on the prev button render the second manga item', async () => {
    render(<PopularManga manga={mangaListTest} />);

    const arrowButtons = screen.getAllByTestId('arrow-button');
    const dotButtons = screen.queryAllByTestId('dot-button');

    fireEvent.click(arrowButtons[0]);

    await waitFor(() => {
      expect(screen.getByTestId('manga-cover')).toHaveAttribute(
        'alt',
        'Bleach cover',
      );
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
        'Bleach',
      );
      expect(screen.queryByText('ون بيس')).not.toBeInTheDocument();
      expect(screen.queryByText('ناروتو')).not.toBeInTheDocument();
      const listItems = screen.getAllByRole('listitem');
      expect(listItems).toHaveLength(1);
      listItems.forEach((item, i) => {
        expect(item).toHaveTextContent(
          mangaListTest[2].categories?.[i]?.name || '',
        );
      });

      expect(dotButtons[2]).toHaveClass('bg-primary-400 w-5');
    });
  });

  it('Should clicking on the non-current dot render the other manga item', async () => {
    render(<PopularManga manga={mangaListTest} />);

    const dotButtons = screen.queryAllByTestId('dot-button');

    fireEvent.click(dotButtons[1]);

    await waitFor(() => {
      expect(screen.getByTestId('manga-cover')).toHaveAttribute(
        'alt',
        'Naruto cover',
      );
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
        'Naruto',
      );
      expect(screen.getByText('ناروتو')).toBeInTheDocument();
      const listItems = screen.getAllByRole('listitem');
      expect(listItems).toHaveLength(3);
      listItems.forEach((item, i) => {
        expect(item).toHaveTextContent(
          mangaListTest[1].categories?.[i]?.name || '',
        );
      });

      expect(dotButtons[1]).toHaveClass('bg-primary-400 w-5');
    });

    fireEvent.click(dotButtons[0]);

    await waitFor(() => {
      expect(screen.getByTestId('manga-cover')).toHaveAttribute(
        'alt',
        'One Piece cover',
      );
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
        'One Piece',
      );
      expect(screen.getByText('ون بيس')).toBeInTheDocument();
      const listItems = screen.getAllByRole('listitem');
      expect(listItems).toHaveLength(2);
      listItems.forEach((item, i) => {
        expect(item).toHaveTextContent(
          mangaListTest[0].categories?.[i]?.name || '',
        );
      });

      expect(dotButtons[0]).toHaveClass('bg-primary-400 w-5');
    });

    fireEvent.click(dotButtons[2]);

    await waitFor(() => {
      expect(screen.getByTestId('manga-cover')).toHaveAttribute(
        'alt',
        'Bleach cover',
      );
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
        'Bleach',
      );
      expect(screen.queryByText('ون بيس')).not.toBeInTheDocument();
      expect(screen.queryByText('ناروتو')).not.toBeInTheDocument();
      const listItems = screen.getAllByRole('listitem');
      expect(listItems).toHaveLength(1);
      listItems.forEach((item, i) => {
        expect(item).toHaveTextContent(
          mangaListTest[2].categories?.[i]?.name || '',
        );
      });

      expect(dotButtons[2]).toHaveClass('bg-primary-400 w-5');
    });
  });
});
