import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUp, getOAuthUrl } from '../../lib/auth';
import { AuthLayout } from '../../layouts/AuthLayout';
import { useAuth } from '../../lib/auth-context';
import { initializeGuestDb } from '../../lib/insforge';

export default function SignUp() {
  const navigate = useNavigate();
  const { refreshViewer } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleContinueAsGuest = async () => {
    setIsLoading(true);
    setError('');
    try {
      window.sessionStorage.setItem('insforge_is_guest', 'true');
      initializeGuestDb();
      await refreshViewer();
      navigate('/dashboard');
    } catch {
      setError('Failed to initiate guest session.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider: string) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await getOAuthUrl(provider);
      if ('url' in result) {
        window.location.href = result.url;
        return;
      }
      if ('error' in result) {
        setError(result.error);
      }
    } catch {
      setError(`Failed to initiate ${provider} sign-in.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const result = await signUp(email.trim(), password, name.trim());

      if (result.success) {
        if (result.requireVerification) {
          setSuccessMsg('Account created! Please check your email to verify your address.');
        } else {
          // No verification required: user is auto signed-in or redirected to sign-in
          setSuccessMsg('Registration successful! Redirecting to sign in...');
          setTimeout(() => {
            navigate('/auth/sign-in');
          }, 2000);
        }
        return;
      }

      setError(result.error);
    } catch {
      setError('An unexpected error occurred during registration.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      footer={
        <p className="text-textMuted font-sans">
          Already have an account?{' '}
          <Link to="/auth/sign-in" className="text-accent hover:underline font-medium ml-1">
            Sign in
          </Link>
        </p>
      }
    >
      {/* Editorial Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-textPrimary leading-none select-none">
          Get Started
        </h1>
        <p className="text-sm text-textMuted mt-2 font-sans select-none">
          Build your preparation workstation today.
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
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 select-text">
          {/* Name Field (Optional - no teal dot) */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-xs font-sans tracking-wider uppercase text-textMuted flex items-center gap-1 font-medium select-none">
              <span>Display Name</span>
            </label>
            <input
              id="name"
              type="text"
              placeholder="e.g. John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-editorial font-sans text-[15px]"
            />
          </div>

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
            <label htmlFor="password" className="text-xs font-sans tracking-wider uppercase text-textMuted flex items-center gap-1 font-medium select-none">
              <span>Password</span>
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="new-password"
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

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="h-12 bg-bgDark text-textOnDark hover:bg-accent hover:text-bgDark font-sans text-sm tracking-widest uppercase font-semibold transition-all duration-150 rounded-[2px] mt-2 select-none flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Registering...' : 'Register'}
          </button>

          {/* Divider */}
          <div className="flex items-center my-3 select-none">
            <div className="flex-grow border-t border-[#ECEAE6]"></div>
            <span className="px-3 text-[10px] font-mono uppercase tracking-wider text-textMuted">or continue with</span>
            <div className="flex-grow border-t border-[#ECEAE6]"></div>
          </div>

          {/* OAuth Buttons */}
          <div className="grid grid-cols-2 gap-4 select-none">
            <button
              type="button"
              onClick={() => handleOAuthSignIn('google')}
              disabled={isLoading}
              className="h-11 border border-[#ECEAE6] hover:border-textMuted bg-white hover:bg-[#FDFDFD] transition-colors flex items-center justify-center font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] cursor-pointer"
            >
              <svg className="w-4 h-4 mr-2 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </button>
            <button
              type="button"
              onClick={() => handleOAuthSignIn('github')}
              disabled={isLoading}
              className="h-11 border border-[#ECEAE6] hover:border-textMuted bg-white hover:bg-[#FDFDFD] transition-colors flex items-center justify-center font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] cursor-pointer"
            >
              <svg className="w-4 h-4 mr-2 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.066 6.839 9.39.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.062 22 16.417 22 12c0-5.523-4.477-10-10-10z" />
              </svg>
              GitHub
            </button>
          </div>

          {/* Guest Session Button */}
          <button
            type="button"
            onClick={handleContinueAsGuest}
            disabled={isLoading}
            className="h-12 w-full mt-4 border border-dashed border-accent hover:border-solid hover:bg-accent/5 text-accent font-sans text-xs tracking-widest uppercase font-bold transition-all duration-150 rounded-[2px] cursor-pointer"
          >
            Continue as Guest
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
