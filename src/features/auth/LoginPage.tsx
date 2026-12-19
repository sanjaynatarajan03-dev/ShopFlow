import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { AuthLayout } from './AuthLayout';

const inputClasses =
  'h-[46px] w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3.5 text-sm text-[#172B21] placeholder:text-[#78877D] transition-colors focus:border-[#2F6B4F] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/20';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('rajesh@ganeshkirana.in');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setNotice({ type: 'error', message: 'Please enter both email and password.' });
      return;
    }
    navigate('/dashboard');
  };

  return (
    <AuthLayout
      activeMode="login"
      title="Welcome Back"
      subtitle="Sign in to access your ShopFlow business workspace."
    >
      <div className="space-y-4">
        <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-sm font-medium text-[#172B21]">
              Email address <span className="text-[#D66A45]">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@business.in"
              className={inputClasses}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block text-sm font-medium text-[#172B21]">
                Password <span className="text-[#D66A45]">*</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#2F6B4F] underline-offset-4 hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClasses} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#78877D] transition-colors hover:text-[#172B21]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="group mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[8px] border-b-[3px] border-b-[#D66A45] bg-[#163B2B] px-4 text-sm font-semibold text-white transition-all duration-[180ms] ease-out hover:-translate-y-[2px] hover:bg-[#24563D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] focus-visible:ring-offset-2 active:scale-[0.98] active:duration-[100ms]"
          >
            <span>Login</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-[180ms] ease-out group-hover:translate-x-[2px]" />
          </button>
        </form>

        <p className="pt-1 text-center text-sm text-[#46574D]">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#2F6B4F] underline-offset-4 hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
