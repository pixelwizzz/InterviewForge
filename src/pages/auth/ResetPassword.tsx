import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { sendResetEmail, resetPassword } from '../../lib/auth';
import { AuthLayout } from '../../layouts/AuthLayout';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Extract link tokens if this is the reset redirection flow
  const token = searchParams.get('token');
  const status = searchParams.get('insforge_status');
  const isResetting = status === 'ready' && !!token;

  useEffect(() => {
    const errorParam = searchParams.get('insforge_error');
    if (searchParams.get('insforge_status') === 'error' && errorParam) {
      setError(errorParam);
    }
  }, [searchParams]);

  // Handler for A: Request Reset Link
  const handleRequestLink = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const result = await sendResetEmail(email.trim());
      if (result.success) {
        setSuccessMsg(
          'If this address is registered, a password reset link has been dispatched to it. Please check your inbox.'
        );
      } else {
        setError(result.error);
      }
    } catch {
      setError('An unexpected error occurred requesting reset.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handler for B: Reset Password
  const handleResetPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const result = await resetPassword(password, token!);
      if (result.success) {
        setSuccessMsg('Your password has been reset successfully. You may now sign in.');
      } else {
        setError(result.error);
      }
    } catch {
      setError('An unexpected error occurred during password reset.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      footer={
        <p className="text-textMuted font-sans">
          <Link to="/auth/sign-in" className="text-accent hover:underline font-medium">
            Back to sign in
          </Link>
        </p>
      }
    >
      {/* Editorial Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-textPrimary leading-none select-none">
          {isResetting ? 'Choose Password' : 'Reset Password'}
        </h1>
        <p className="text-sm text-textMuted mt-2 font-sans select-none">
          {isResetting
            ? 'Establish a new secure access phrase for your account.'
            : 'Provide your email address to request a magic reset link.'}
        </p>
      </div>

      {successMsg ? (
        <div className="text-sm text-accent bg-[#F0FCFA] border-l-2 border-accent p-4 font-sans leading-relaxed flex flex-col gap-3">
          <span>{successMsg}</span>
          <Link
            to="/auth/sign-in"
            className="text-xs text-accent font-medium tracking-wider uppercase hover:underline mt-1"
          >
            Go to Sign In &rarr;
          </Link>
        </div>
      ) : isResetting ? (
        // Form B: Perform actual reset using token
        <form onSubmit={handleResetPassword} className="flex flex-col gap-6 select-text">
          {/* New Password */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="new-password" className="text-xs font-sans tracking-wider uppercase text-textMuted flex items-center gap-1 font-medium select-none">
              <span>New Password</span>
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
            </label>
            <input
              id="new-password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-editorial font-sans text-[15px]"
            />
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirm-password" className="text-xs font-sans tracking-wider uppercase text-textMuted flex items-center gap-1 font-medium select-none">
              <span>Confirm Password</span>
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-editorial font-sans text-[15px]"
            />
          </div>

          {/* Error notice */}
          {error && (
            <div className="text-xs text-accentWarm bg-[#FFF9F0] border-l-2 border-accentWarm p-3 font-sans leading-relaxed">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="h-12 bg-bgDark text-textOnDark hover:bg-accent hover:text-bgDark font-sans text-sm tracking-widest uppercase font-semibold transition-all duration-150 rounded-[2px] mt-2 select-none flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      ) : (
        // Form A: Request Email reset link
        <form onSubmit={handleRequestLink} className="flex flex-col gap-6 select-text">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-sans tracking-wider uppercase text-textMuted flex items-center gap-1 font-medium select-none">
              <span>Email Address</span>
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

          {/* Error notice */}
          {error && (
            <div className="text-xs text-accentWarm bg-[#FFF9F0] border-l-2 border-accentWarm p-3 font-sans leading-relaxed">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="h-12 bg-bgDark text-textOnDark hover:bg-accent hover:text-bgDark font-sans text-sm tracking-widest uppercase font-semibold transition-all duration-150 rounded-[2px] mt-2 select-none flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
