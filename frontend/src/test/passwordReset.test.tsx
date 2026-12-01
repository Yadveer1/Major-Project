import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ForgotPasswordPage } from '@/pages/public/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/public/ResetPasswordPage';

const api = vi.hoisted(() => ({ forgotPassword: vi.fn(), resetPassword: vi.fn() }));
vi.mock('@/api/authApi', () => ({ authApi: api }));

describe('password reset', () => {
  beforeEach(() => vi.resetAllMocks());

  it('sends a reset request before displaying confirmation', async () => {
    api.forgotPassword.mockResolvedValue(undefined);
    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Institutional Email'), { target: { value: 'student@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /send reset instructions/i }));
    expect(api.forgotPassword).toHaveBeenCalledWith('student@example.com');
    expect(await screen.findByText('Reset link sent')).toBeInTheDocument();
  });

  it('submits the token and chosen password', async () => {
    api.resetPassword.mockResolvedValue(undefined);
    render(<MemoryRouter initialEntries={['/reset-password?token=abc']}><Routes><Route path="/reset-password" element={<ResetPasswordPage />} /></Routes></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'password123' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /reset password/i }));
    await waitFor(() => expect(api.resetPassword).toHaveBeenCalledWith('abc', 'password123'));
    expect(await screen.findByText('Password reset successfully.')).toBeInTheDocument();
  });
});
