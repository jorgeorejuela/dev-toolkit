import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Page from '../src/app/page';

describe('Home Page', () => {
  it('renders the main heading', () => {
    render(<Page />);
    expect(screen.getByText(/{{PROJECT_NAME}}/)).toBeDefined();
  });

  it('renders the docs link', () => {
    render(<Page />);
    const link = screen.getByRole('link', { name: /read the docs/i });
    expect(link).toHaveAttribute('href', 'https://nextjs.org/docs');
  });
});
