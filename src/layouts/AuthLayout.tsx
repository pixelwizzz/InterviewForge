import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function AuthLayout({
  children,
  footer,
}: {
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-bgDark flex flex-col justify-center items-center p-6 relative overflow-hidden select-none">
      {/* Dynamic ambient highlight */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-accent opacity-5 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-accent-warm opacity-[0.03] rounded-full filter blur-[120px] pointer-events-none" />

      {/* Brand Header */}
      <div className="mb-8 z-10">
        <Link to="/" className="flex items-center gap-1 group select-none">
          <span className="font-serif text-2xl text-textOnDark tracking-wide group-hover:text-accent transition-colors duration-150">
            INTERVIEW
          </span>
          <span className="text-accent font-light text-2xl">/</span>
          <span className="font-sans font-extralight text-textOnDark tracking-wider text-xl">
            FORGE
          </span>
        </Link>
      </div>

      {/* Main Auth Card (Strict, sharp geometry: 0px - 2px rounded as committed!) */}
      <div className="w-full max-w-[420px] bg-bgSurface border border-[#ECEAE6] rounded shadow-2xl p-8 z-10 flex flex-col">
        {children}

        {/* Muted Footer */}
        <div className="mt-8 text-center text-sm text-textMuted border-t border-[#ECEAE6] pt-6 font-sans">
          {footer}
        </div>
      </div>
    </main>
  );
}
