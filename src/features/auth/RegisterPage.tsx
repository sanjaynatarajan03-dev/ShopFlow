import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { AuthLayout } from './AuthLayout';

export function RegisterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password) {
      setNotice({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }
    if (password !== confirmPassword) {
      setNotice({ type: 'error', message: 'Passwords do not match.' });
      return;
    }
    if (!acceptedTerms) {
      setNotice({ type: 'error', message: 'Please accept the terms and conditions.' });
      return;
    }
    navigate('/onboarding/business-details');
  };

  return (
    <AuthLayout
      title="Create your ShopFlow account"
      subtitle="Start managing your retail store in minutes."
    >
      <div className="space-y-4">
        <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Rajesh Sharma"
          />
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="rajesh@ganeshkirana.in"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password"
          />
          <Input
            label="Confirm Password"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
          />

          <label className="flex items-start gap-2 text-xs text-[#475569]">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#E2E8F0] text-[#2563EB]"
            />
            <span>I agree to the ShopFlow Terms of Service and Privacy Policy.</span>
          </label>

          <Button type="submit" className="w-full">
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-[#475569]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#2563EB] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
