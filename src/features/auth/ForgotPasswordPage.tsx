import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { AuthLayout } from './AuthLayout';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setNotice({ type: 'error', message: 'Please enter your registered email address.' });
      return;
    }
    setNotice({
      type: 'success',
      message: 'Preview: Password reset instructions would be sent to your email.',
    });
  };

  return (
    <AuthLayout
      title="Forgot password"
      subtitle="Enter your email address and we will send you a reset link."
    >
      <div className="space-y-4">
        <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@business.in"
          />
          <Button type="submit" className="w-full">
            Send Reset Link
          </Button>
        </form>

        <p className="text-center text-sm text-[#475569]">
          Remembered your password?{' '}
          <Link to="/login" className="font-medium text-[#2563EB] hover:underline">
            Back to Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
