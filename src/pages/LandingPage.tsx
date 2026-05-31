import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import {
  IconCategory,
  IconHelp,
  IconRotate,
  IconNotebook,
  IconChartBar,
} from '@tabler/icons-react';

export default function LandingPage() {
  const { viewer } = useAuth();

  const features = [
    {
      title: 'Categories & Topics',
      desc: 'Organize preparation modules. Take markdown-compatible notes with selective focus.',
      icon: IconCategory,
    },
    {
      title: 'Question Tracker',
      desc: 'Track solved questions across LeetCode and HackerRank. Log code solutions instantly.',
      icon: IconHelp,
    },
    {
      title: 'Spaced Repetition',
      desc: 'Smart revision scheduling with card-flip reviews. Keep topics active in memory.',
      icon: IconRotate,
    },
    {
      title: 'Mock Interview Journal',
      desc: 'Record interview mistakes and key learnings. Build high-signal interview feedback loops.',
      icon: IconNotebook,
    },
    {
      title: 'Ready Analytics',
      desc: 'Track preparation consistency with heatmaps, charts, and readiness index scores.',
      icon: IconChartBar,
    },
  ];

  return (
    <div className="min-h-screen bg-bgBase text-textPrimary flex flex-col justify-between font-sans selection:bg-accent selection:text-bgDark relative overflow-hidden">
      {/* Dynamic light visual depth accents */}
      <div className="absolute top-[-300px] right-[-100px] w-[600px] h-[600px] bg-accent/5 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-200px] left-[-200px] w-[500px] h-[500px] bg-accent-warm/5 rounded-full filter blur-[120px] pointer-events-none" />

      {/* Header / Navigation */}
      <header className="max-w-[1100px] w-full mx-auto px-6 h-20 flex items-center justify-between z-10 shrink-0">
        <Link to="/" className="flex items-center gap-1.5 group select-none">
          <span className="font-serif text-2xl tracking-wide group-hover:text-accent transition-colors duration-150">
            INTERVIEW
          </span>
          <span className="text-accent font-light text-2xl">/</span>
          <span className="font-sans font-extralight tracking-wider text-xl">
            FORGE
          </span>
        </Link>

        <div className="flex items-center gap-6 select-none">
          {viewer.isAuthenticated ? (
            <Link
              to="/dashboard"
              className="h-10 px-5 bg-bgDark text-textOnDark hover:bg-accent hover:text-bgDark transition-colors font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] flex items-center"
            >
              Enter Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/auth/sign-in"
                className="text-xs text-textMuted hover:text-textPrimary tracking-widest uppercase font-semibold transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/auth/sign-up"
                className="h-10 px-5 bg-bgDark text-textOnDark hover:bg-accent hover:text-bgDark transition-colors font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] flex items-center"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section (Asymmetric Editorial 90/10 Layout!) */}
      <main className="max-w-[1100px] w-full mx-auto px-6 py-12 md:py-20 z-10 flex-1 flex flex-col justify-center">
        <div className="max-w-4xl flex flex-col items-start text-left select-text">
          <div className="text-2xs font-mono font-bold text-accent tracking-[0.2em] uppercase mb-4">
            THE PLATFORM FOR HIGH-SIGNAL ENGINEER PREPARATION
          </div>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl tracking-tight leading-[0.95] text-textPrimary">
            The Operating System for Technical Interviews.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-textMuted max-w-2xl font-sans leading-relaxed">
            Organize preparation topics, maintain high-grit revision notes, track solved questions, and monitor your consistency in one focused workspace.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-8 select-none">
            <Link
              to="/dashboard"
              className="h-12 px-8 bg-bgDark text-textOnDark hover:bg-accent hover:text-bgDark font-sans text-sm tracking-widest uppercase font-semibold transition-all duration-150 rounded-[2px] flex items-center justify-center shadow-lg"
            >
              Access War Room
            </Link>
            <Link
              to="/auth/sign-up"
              className="h-12 px-8 border border-[#ECEAE6] hover:border-accent hover:text-accent font-sans text-sm tracking-widest uppercase font-semibold transition-all duration-150 rounded-[2px] flex items-center justify-center bg-bgSurface"
            >
              Start Preparing
            </Link>
          </div>
        </div>

        {/* Feature Grid (Clean sharp cards, no purple, no glass) */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16 md:mt-24 select-none">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] flex flex-col justify-between min-h-[160px] hover:border-accent transition-all duration-200"
              >
                <div className="flex flex-col gap-3">
                  <div className="w-8 h-8 rounded-full bg-bgBase text-bgDark flex items-center justify-center border border-[#ECEAE6]">
                    <Icon className="w-4 h-4 text-textMuted" />
                  </div>
                  <h3 className="font-serif text-lg text-textPrimary">{feat.title}</h3>
                  <p className="text-xs text-textMuted font-sans leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-[1100px] w-full mx-auto px-6 h-16 border-t border-[#ECEAE6] flex items-center justify-between text-2xs font-sans tracking-widest uppercase text-textMuted z-10 select-none">
        <span>© {new Date().getFullYear()} InterviewForge</span>
        <span>
          Powered by{' '}
          <a
            href="https://insforge.dev"
            target="_blank"
            rel="noreferrer"
            className="text-textPrimary hover:text-accent hover:underline font-semibold"
          >
            InsForge BaaS
          </a>
        </span>
      </footer>
    </div>
  );
}
