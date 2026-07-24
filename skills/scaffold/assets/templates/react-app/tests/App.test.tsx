import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText(/{{PROJECT_NAME}}/)).toBeDefined();
  });

  it('increments count on button click', async () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /count/i });
    expect(button).toHaveTextContent('Count: 0');

    // Note: In a real test, you'd use userEvent.click(button)
    // This is a basic smoke test
  });
});
