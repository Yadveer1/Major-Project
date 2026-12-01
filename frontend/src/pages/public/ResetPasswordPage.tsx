import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '@/api/authApi';
import { getErrorMessage } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) return;
    if (password !== confirmation) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authApi.resetPassword(token, password);
      setComplete(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (complete) return <div><p>Password reset successfully.</p><Link to="/login">Back to Sign In</Link></div>;
  if (!token) return <div><p>Reset link is missing a token.</p><Link to="/forgot-password">Request another link</Link></div>;

  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="text-xl font-bold">Choose a new password</h2>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <Input label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} maxLength={64} required />
      <Input label="Confirm password" type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} minLength={8} maxLength={64} required />
      <Button type="submit" className="w-full" isLoading={loading}>Reset password</Button>
    </form>
  );
}
