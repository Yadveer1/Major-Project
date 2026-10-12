import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Input } from '@/components/ui/Input';

describe('Input Component', () => {
  it('renders input with label and helper text', () => {
    render(
      <Input
        label="Campus Email"
        helperText="Use your university domain"
        placeholder="student@campusos.internal"
      />
    );

    expect(screen.getByLabelText(/Campus Email/i)).toBeInTheDocument();
    expect(screen.getByText(/Use your university domain/i)).toBeInTheDocument();
  });

  it('renders error message when error is provided', () => {
    render(
      <Input
        label="Password"
        error="Password must contain at least 6 characters"
      />
    );

    expect(screen.getByText(/Password must contain at least 6 characters/i)).toBeInTheDocument();
  });

  it('toggles password visibility', () => {
    render(<Input label="Secure Key" isPassword defaultValue="Secret123" />);

    const input = screen.getByLabelText(/Secure Key/i) as HTMLInputElement;
    expect(input.type).toBe('password');

    const toggleButton = screen.getByRole('button');
    fireEvent.click(toggleButton);

    expect(input.type).toBe('text');
  });
});
