import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import {
  IconLayoutDashboard,
  IconCategory,
  IconHelp,
  IconRotate,
  IconNotebook,
  IconChartBar,
  IconSettings,
  IconLogout,
  IconBell,
  IconChevronDown,
} from '@tabler/icons-react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { viewer, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: IconLayoutDashboard },
    { label: 'Categories', path: '/categories', icon: IconCategory },
    { label: 'Questions', path: '/questions', icon: IconHelp },
    { label: 'Revisions', path: '/revisions', icon: IconRotate },
    { label: 'Interviews', path: '/interviews', icon: IconNotebook },
    { label: 'Analytics', path: '/analytics', icon: IconChartBar },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth/sign-in');
  };

  return (
    <div className="min-h-screen flex flex-col bg-bgBase">
      {/* Topbar */}
      <header className="h-16 bg-bgDark border-b border-[#292D3E] flex items-center justify-between px-6 z-20 shrink-0">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1.5 group select-none">
          <span className="font-serif text-2xl text-textOnDark tracking-wide group-hover:text-accent transition-colors duration-150">
            INTERVIEW
          </span>
          <span className="text-accent font-light text-2xl">/</span>
          <span className="font-sans font-extralight text-textOnDark tracking-wider text-xl">
            FORGE
          </span>
        </Link>

        {/* Right Action Bar */}
        <div className="flex items-center gap-6">
          {/* Notification Bell */}
          <button className="relative p-1.5 text-textMuted hover:text-accent hover:bg-[#1A1E2B] transition-colors rounded select-none group">
            <IconBell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full ring-2 ring-bgDark" />
          </button>

          {/* User profile dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 text-textOnDark hover:text-accent focus:outline-none transition-colors py-1 select-none"
            >
              {viewer.avatarUrl ? (
                <img
                  src={viewer.avatarUrl}
                  alt={viewer.name || viewer.email || 'avatar'}
                  className="w-7 h-7 rounded-full border border-accent object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-accent text-bgDark flex items-center justify-center font-mono text-sm font-bold">
                  {(viewer.name || viewer.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <span className="text-sm font-sans tracking-wide max-w-[120px] truncate hidden md:inline">
                {viewer.name || viewer.email?.split('@')[0]}
              </span>
              <IconChevronDown className={`w-4 h-4 text-textMuted transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setDropdownOpen(false)} />
                <div className="absolute right-0 mt-2 w-48 bg-[#1A1E2B] border border-[#292D3E] rounded shadow-2xl py-1 z-30 select-none">
                  <div className="px-4 py-2 border-b border-[#292D3E]">
                    <p className="text-xs text-textMuted tracking-wider font-mono uppercase">User Account</p>
                    <p className="text-sm font-sans text-textOnDark truncate font-medium mt-0.5">{viewer.name || 'User'}</p>
                    <p className="text-xs text-textMuted truncate mt-0.5">{viewer.email}</p>
                  </div>
                  <Link
                    to="/settings"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-textOnDark hover:bg-[#292D3E] hover:text-accent transition-colors"
                  >
                    <IconSettings className="w-4 h-4" />
                    <span>Settings</span>
                  </Link>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      void handleSignOut();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-accentWarm hover:bg-[#292D3E] transition-colors text-left"
                  >
                    <IconLogout className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main layout shell (Sidebar + Page Area) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-[220px] bg-bgSidebar border-r border-[#1F2433] flex flex-col justify-between shrink-0 select-none z-10">
          {/* Main Navigation */}
          <nav className="py-8 flex flex-col gap-1">
            {menuItems.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group relative flex items-center gap-3 px-6 py-3.5 transition-all duration-150 ease-out hover:translate-x-1 ${
                    isActive
                      ? 'text-accent font-medium'
                      : 'text-textMuted hover:text-textOnDark'
                  }`}
                >
                  {/* Faint active indicator vertical border */}
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-accent shadow-[0_0_8px_var(--accent)]" />
                  )}
                  <Icon className={`w-[16px] h-[16px] shrink-0 transition-colors ${isActive ? 'text-accent' : 'group-hover:text-textOnDark'}`} />
                  <span className="text-2xs font-sans font-medium tracking-[0.08em] uppercase mt-0.5">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom Settings & SignOut */}
          <div className="p-4 border-t border-[#1F2433] flex flex-col gap-1.5">
            <Link
              to="/settings"
              className={`flex items-center gap-3 px-3 py-2.5 rounded text-textMuted hover:text-textOnDark transition-colors ${
                location.pathname === '/settings' ? 'text-textOnDark bg-[#1A1E2B]' : ''
              }`}
            >
              <IconSettings className="w-[16px] h-[16px] shrink-0" />
              <span className="text-2xs font-sans tracking-[0.08em] uppercase">Settings</span>
            </Link>
            <button
              onClick={() => void handleSignOut()}
              className="flex items-center gap-3 px-3 py-2.5 text-textMuted hover:text-accentWarm transition-colors text-left w-full"
            >
              <IconLogout className="w-[16px] h-[16px] shrink-0" />
              <span className="text-2xs font-sans tracking-[0.08em] uppercase">Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Scrollable Content Canvas */}
        <main className="flex-1 overflow-y-auto bg-bgBase p-6 md:p-10 flex justify-center">
          <div className="w-full max-w-[1100px] flex flex-col">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
