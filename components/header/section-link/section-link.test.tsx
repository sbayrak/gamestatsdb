import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SectionLink from './section-link';

const usePathnameMock = jest.fn();
jest.mock('next/navigation', () => ({
  usePathname: () => usePathnameMock(),
}));

describe('SectionLink', () => {
  const scrollIntoView = jest.fn();
  let reduceMotion = false;

  beforeEach(() => {
    scrollIntoView.mockReset();
    reduceMotion = false;
    Element.prototype.scrollIntoView = scrollIntoView;
    window.matchMedia = jest.fn().mockImplementation(() => ({
      matches: reduceMotion,
    })) as unknown as typeof window.matchMedia;
    document.body.innerHTML = '';
  });

  function renderWithTarget() {
    const target = document.createElement('section');
    target.id = 'specials';
    document.body.appendChild(target);
    render(<SectionLink href='/#specials'>Specials</SectionLink>);
  }

  it('smooth-scrolls to the section on the home page', async () => {
    usePathnameMock.mockReturnValue('/');
    renderWithTarget();

    await userEvent.click(screen.getByRole('link', { name: 'Specials' }));

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
    expect(window.location.hash).toBe('#specials');
  });

  it('jumps instantly when reduced motion is requested', async () => {
    usePathnameMock.mockReturnValue('/');
    reduceMotion = true;
    renderWithTarget();

    await userEvent.click(screen.getByRole('link', { name: 'Specials' }));

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto' });
  });

  it('does not intercept the click on other pages', async () => {
    usePathnameMock.mockReturnValue('/about');
    renderWithTarget();

    await userEvent.click(screen.getByRole('link', { name: 'Specials' }));

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
