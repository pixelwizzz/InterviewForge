import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signIn } from '../../lib/auth';
import { useAuth } from '../../lib/auth-context';
import { AuthLayout } from '../../layouts/AuthLayout';

export default function SignIn() {
  const navigate = useNavigate();
  const { refreshViewer } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await signIn(email.trim(), password);

      if (result.success) {
        await refreshViewer();
        navigate('/dashboard');
        return;
      }

      setError(result.error);
    } catch {
      setError('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      footer={
        <p className="text-textMuted font-sans">
          Don't have an account?{' '}
          <Link to="/auth/sign-up" className="text-accent hover:underline font-medium ml-1">
            Sign up
          </Link>
        </p>
      }
    >
      {/* Editorial Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-textPrimary leading-none select-none">
          Welcome back
        </h1>
        <p className="text-sm text-textMuted mt-2 font-sans select-none">
          Sign in to access your war room.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 select-text">
        {/* Email Field */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-xs font-sans tracking-wider uppercase text-textMuted flex items-center gap-1 font-medium select-none">
            <span>Email</span>
            <span className="w-1.5 h-1.5 bg-accent rounded-full" />
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-editorial font-sans text-[15px]"
          />
        </div>

        {/* Password Field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center select-none">
            <label htmlFor="password" className="text-xs font-sans tracking-wider uppercase text-textMuted flex items-center gap-1 font-medium">
              <span>Password</span>
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
            </label>
            <Link to="/auth/reset-password" className="text-xs text-textMuted hover:text-accent hover:underline font-sans">
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-editorial font-sans text-[15px]"
          />
        </div>

        {/* Error message */}
        {error && (
          <div className="text-xs text-accentWarm bg-[#FFF9F0] border-l-2 border-accentWarm p-3 font-sans leading-relaxed">
            {error}
          </div>
        )}

        {/* Submit button (Sharp geometry: rounded-sm or rounded-[2px]) */}
        <button
          type="submit"
          disabled={isLoading}
          className="h-12 bg-bgDark text-textOnDark hover:bg-accent hover:text-bgDark font-sans text-sm tracking-widest uppercase font-semibold transition-all duration-150 rounded-[2px] mt-2 select-none flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Authenticating...' : 'Sign In'}
        </button>
      </form>
    </AuthLayout>
  );
}
