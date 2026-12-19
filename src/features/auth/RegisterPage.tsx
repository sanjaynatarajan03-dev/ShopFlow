import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { AuthLayout } from './AuthLayout';

const inputClasses =
  'h-[46px] w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3.5 text-sm text-[#172B21] placeholder:text-[#78877D] transition-colors focus:border-[#2F6B4F] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/20';

export function RegisterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    navigate('/onboarding/business-details');
  };

  return (
    <AuthLayout
      activeMode="signup"
      title="Create Your Business"
      subtitle="Set up your ShopFlow account to get started."
    >
      <div className="space-y-4">
        <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="register-name" className="block text-sm font-medium text-[#172B21]">
              Full name <span className="text-[#D66A45]">*</span>
            </label>
            <input
              id="register-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Rajesh Sharma"
              className={inputClasses}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-email" className="block text-sm font-medium text-[#172B21]">
              Email address <span className="text-[#D66A45]">*</span>
            </label>
            <input
              id="register-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rajesh@ganeshkirana.in"
              className={inputClasses}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-password" className="block text-sm font-medium text-[#172B21]">
              Password <span className="text-[#D66A45]">*</span>
            </label>
            <input
              id="register-password"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className={inputClasses}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-confirm-password"
              className="block text-sm font-medium text-[#172B21]"
            >
              Confirm password <span className="text-[#D66A45]">*</span>
            </label>
            <input
              id="register-confirm-password"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className={inputClasses}
            />
          </div>

          <button
            type="submit"
            className="group mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[8px] border-b-[3px] border-b-[#D66A45] bg-[#163B2B] px-4 text-sm font-semibold text-white transition-all duration-[180ms] ease-out hover:-translate-y-[2px] hover:bg-[#24563D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] focus-visible:ring-offset-2 active:scale-[0.98] active:duration-[100ms]"
          >
            <span>Create Account</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-[180ms] ease-out group-hover:translate-x-[2px]" />
          </button>
        </form>

        <p className="pt-1 text-center text-sm text-[#46574D]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#2F6B4F] underline-offset-4 hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
