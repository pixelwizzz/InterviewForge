import { useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { exchangeAuthCode } from './lib/auth';
import { useAuth } from './lib/auth-context';
import { ProtectedRoute } from './components/ProtectedRoute';

// Import our custom pages
import SignIn from './pages/auth/SignIn';
import SignUp from './pages/auth/SignUp';
import ResetPassword from './pages/auth/ResetPassword';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import TopicsList from './pages/TopicsList';
import TopicDetail from './pages/TopicDetail';
import Questions from './pages/Questions';
import Revisions from './pages/Revisions';
import Interviews from './pages/Interviews';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import LandingPage from './pages/LandingPage';


function AuthCallbackPage() {
  const navigate = useNavigate();
  const { viewer, isLoading, refreshViewer } = useAuth();
  const [error, setError] = useState('');
  const exchangeStarted = useRef(false);

  useEffect(() => {
    if (viewer.isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [viewer.isAuthenticated, navigate]);

  useEffect(() => {
    if (isLoading || exchangeStarted.current) return;

    const url = new URL(window.location.href);
    const code = url.searchParams.get('insforge_code');

    if (!code) {
      if (!viewer.isAuthenticated) {
        navigate('/auth/sign-in', { replace: true });
      }
      return;
    }

    exchangeStarted.current = true;

    void (async () => {
      const result = await exchangeAuthCode(code);

      if (result.success) {
        await refreshViewer();
        navigate('/dashboard', { replace: true });
        return;
      }

      setError(result.error);
    })();
  }, [isLoading, navigate, refreshViewer, viewer.isAuthenticated]);

  if (error) {
    return (
      <main className="min-h-screen bg-bgDark flex flex-col justify-center items-center p-6 text-center select-none">
        <div className="w-full max-w-[420px] bg-bgSurface border border-[#ECEAE6] rounded p-8">
          <h1 className="font-serif text-2xl text-accentWarm">Unable to complete sign-in</h1>
          <p className="text-sm text-textMuted mt-3 font-sans leading-relaxed">{error}</p>
          <Link to="/auth/sign-in" className="inline-block mt-6 text-xs text-accent font-medium tracking-wider uppercase hover:underline">
            Back to sign in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-bgDark flex items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public Guest Routes */}
      <Route path="/auth/sign-in" element={<SignIn />} />
      <Route path="/auth/sign-up" element={<SignUp />} />
      <Route path="/auth/reset-password" element={<ResetPassword />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />

      {/* Protected Routes (Wrapped in ProtectedRoute guard) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/categories"
        element={
          <ProtectedRoute>
            <Categories />
          </ProtectedRoute>
        }
      />
      <Route
        path="/categories/:id"
        element={
          <ProtectedRoute>
            <TopicsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/topics/:id"
        element={
          <ProtectedRoute>
            <TopicDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/questions"
        element={
          <ProtectedRoute>
            <Questions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/revisions"
        element={
          <ProtectedRoute>
            <Revisions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/interviews"
        element={
          <ProtectedRoute>
            <Interviews />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* Redirect Root / or unknown routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// Inline link import to prevent reference error in AuthCallbackPage if it displays an error
import { Link } from 'react-router-dom';
