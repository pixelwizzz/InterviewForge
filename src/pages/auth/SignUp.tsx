import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '../../lib/auth';
import { AuthLayout } from '../../layouts/AuthLayout';

export default function SignUp() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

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
        </form>
      )}
    </AuthLayout>
  );
}
