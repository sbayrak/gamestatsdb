import { render, screen } from '@testing-library/react';
import Header from './header';

describe('Header tests', () => {
  it('should render header with logo, search and main nav', () => {
    render(<Header />);

    const logo = screen.getByAltText('gamestatsdb_logo');
    const searchInput = screen.getByPlaceholderText(/Search/i);
    const nav = screen.getByRole('navigation', { name: /main/i });

    expect(logo).toBeInTheDocument();
    expect(searchInput).toBeInTheDocument();
    expect(nav).toBeInTheDocument();
  });

  it('should not render a theme toggle', () => {
    render(<Header />);

    expect(
      screen.queryByRole('button', { name: /toggle theme/i })
    ).not.toBeInTheDocument();
  });
});
