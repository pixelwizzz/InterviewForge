import { AppLayout } from '../layouts/AppLayout';
import { useDashboard } from '../hooks/useDashboard';
import {
  IconCheck,
  IconX,
  IconClock,
  IconRefresh,
  IconAlertTriangle,
} from '@tabler/icons-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const todayDate = new Date()
    .toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })
    .toUpperCase();

  const {
    progressData,
    upcomingRevisions,
    readinessScore,
    readinessFactors,
    goals,
    recentActivity,
    overdueCount,
    todayCount,
    isLoading,
    refresh,
    toggleGoal,
  } = useDashboard();

  // 270 degree dial dash offsets
  // Total dasharray = 264. For 270° score out of 100:
  // Offset = 264 - (264 * 270/360 * score/100) -> Wait, let's keep it simple:
  // Dashoffset = 264 - (264 * score / 100) -> This is the typical circular dashoffset!
  const strokeDashoffset = 264 - (264 * readinessScore) / 100;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex flex-col gap-6 select-none animate-pulse">
          <div className="h-6 w-1/4 bg-gray-200 rounded" />
          <div className="h-10 w-2/3 bg-gray-200 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
            <div className="lg:col-span-5 h-96 bg-gray-200 rounded" />
            <div className="lg:col-span-7 h-96 bg-gray-200 rounded" />
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col select-text">
        {/* Editorial Page Header */}
        <div className="mb-8 border-b border-[#ECEAE6] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-textPrimary leading-none">
              Good morning, Engineer.
            </h1>
            <p className="text-sm font-sans text-textMuted mt-2">
              <span className="font-mono">{todayDate}</span> &middot;{' '}
              <span className={overdueCount > 0 ? 'text-[#E05353] font-semibold' : ''}>
                {overdueCount} {overdueCount === 1 ? 'topic' : 'topics'} overdue
              </span>{' '}
              &middot;{' '}
              <span className={todayCount > 0 ? 'text-[#F5A623] font-semibold' : ''}>
                {todayCount} {todayCount === 1 ? 'revision' : 'revisions'} due today
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3 select-none">
            <button
              onClick={() => refresh()}
              className="p-2 border border-[#ECEAE6] hover:border-textMuted transition-colors bg-white rounded-[2px] text-textMuted hover:text-textPrimary"
              title="Refresh Dashboard"
            >
              <IconRefresh size={14} />
            </button>

            <div className="flex items-center gap-2 text-xs font-sans text-textMuted uppercase tracking-wider font-medium bg-[#F0EEE9] px-3 py-1.5 border border-[#ECEAE6] rounded-[2px]">
              <IconClock className="w-3.5 h-3.5" />
              <span>WAR ROOM ACTIVE</span>
            </div>
          </div>
        </div>

        {/* 3-Column Asymmetric Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT Column (42% width equivalent: 5 columns) */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            
            {/* Widget 1: Progress Summary */}
            <div className="border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm">
              <div className="flex items-center justify-between mb-6 select-none">
                <h3 className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted">
                  Module Progress
                </h3>
                <span className="text-2xs font-mono text-textMuted">
                  {progressData.length} {progressData.length === 1 ? 'category' : 'categories'} total
                </span>
              </div>

              {progressData.length === 0 ? (
                <div className="py-8 text-center select-none">
                  <p className="text-textMuted italic font-serif text-sm">
                    No categories registered.
                  </p>
                  <Link
                    to="/categories"
                    className="mt-3 inline-block text-2xs text-accent underline tracking-wider uppercase font-semibold"
                  >
                    Setup Categories &rarr;
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {progressData.map((item, idx) => {
                    const isLow = item.progress < 30 && item.count > 0;
                    return (
                      <div
                        key={idx}
                        className={`flex flex-col gap-1.5 ${
                          isLow
                            ? 'bg-[#FFFAF0] p-2 border-l border-l-[#F5A623] -mx-2 rounded-r-[2px]'
                            : ''
                        }`}
                      >
                        <div className="flex justify-between items-end">
                          <span className="text-sm font-sans text-textPrimary font-semibold">
                            {item.name}
                          </span>
                          <span className="text-xs font-mono font-bold text-accent">
                            {item.progress}%
                          </span>
                        </div>
                        
                        {/* Razor-thin 3px progress bar track */}
                        <div className="w-full h-[3px] bg-[#E5E2DE] rounded-none overflow-hidden select-none">
                          <div
                            className="h-full bg-gradient-to-r from-accent to-[#00A89A] transition-all duration-500 ease-out"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>

                        <div className="flex justify-between items-center text-[10px] font-mono text-textMuted mt-0.5 select-none">
                          <span>
                            {item.completed} of {item.count} mastered
                          </span>
                          {isLow && (
                            <span className="text-[#F5A623] font-bold uppercase tracking-wider flex items-center gap-0.5">
                              <IconAlertTriangle size={10} /> Critical focus
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Widget 2: Upcoming Revisions */}
            <div className="border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm">
              <div className="flex items-center justify-between mb-6 select-none">
                <h3 className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted">
                  Priority Revisions
                </h3>
                <span className="text-2xs font-mono text-textMuted">Live Queue</span>
              </div>

              {upcomingRevisions.length === 0 ? (
                <div className="py-8 text-center select-none">
                  <p className="text-textMuted italic font-serif text-sm">
                    No scheduled revisions in queue.
                  </p>
                  <Link
                    to="/categories"
                    className="mt-3 inline-block text-2xs text-accent underline tracking-wider uppercase font-semibold"
                  >
                    Rate Topics &rarr;
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col select-none">
                  {upcomingRevisions.map((rev, idx) => {
                    const colorMap = {
                      red: 'bg-[#E05353]',
                      amber: 'bg-[#F5A623]',
                      green: 'bg-[#00C4A1]',
                    };

                    return (
                      <div
                        key={idx}
                        className="py-3 border-b border-[#ECEAE6] last:border-0 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Dot indicator */}
                          <div className={`w-2 h-2 rounded-full shrink-0 ${colorMap[rev.color]}`} />
                          <span className="text-sm font-sans text-textPrimary font-semibold truncate">
                            {rev.topic}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] bg-bgBase border border-[#ECEAE6] text-textMuted px-2 py-0.5 rounded-[2px] font-mono uppercase">
                            {rev.category}
                          </span>
                          <span
                            className={`text-2xs font-mono font-bold ${
                              rev.due === 'Overdue' ? 'text-[#E05353] italic' : 'text-textMuted'
                            }`}
                          >
                            {rev.due}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* RIGHT Column (58% width equivalent: 7 columns) */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            
            {/* Top Widget: Interview Readiness Dial */}
            <div className="border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm flex flex-col md:flex-row items-center md:items-start justify-between gap-8">
              <div className="flex-1 flex flex-col items-start text-left">
                <h3 className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted mb-4 select-none">
                  Readiness Score
                </h3>
                <h4 className="font-serif text-2xl text-textPrimary leading-tight">
                  Staff Technical Profile
                </h4>
                <p className="text-sm text-textMuted mt-2 font-sans leading-relaxed">
                  Composite index calculated dynamically from your revision streaks, mock interview outputs, and question solver volumes.
                </p>

                {/* Factors checklist */}
                <div className="grid grid-cols-2 gap-3 mt-6 select-none">
                  {readinessFactors.map((factor, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                          factor.active
                            ? 'border-accent/40 bg-accent/5 text-accent'
                            : 'border-[#ECEAE6] text-textMuted'
                        }`}
                      >
                        {factor.active ? (
                          <IconCheck className="w-3.5 h-3.5 stroke-[2.5]" />
                        ) : (
                          <IconX className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <span
                        className={`text-xs font-sans ${
                          factor.active ? 'text-textPrimary font-semibold' : 'text-textMuted'
                        }`}
                      >
                        {factor.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 270 degree circular SVG Readiness Arc Dial from Stitch design */}
              <div className="relative w-44 h-44 flex items-center justify-center shrink-0 select-none">
                <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Gray background arc */}
                  <circle
                    cx="50"
                    cy="50"
                    fill="none"
                    r="42"
                    stroke="#E5E2DE"
                    strokeWidth="4"
                    strokeDasharray="264"
                    strokeDashoffset="0"
                  />
                  {/* Arc value fill */}
                  <circle
                    cx="50"
                    cy="50"
                    fill="none"
                    r="42"
                    stroke="var(--accent)"
                    strokeWidth="4"
                    strokeDasharray="264"
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="flex flex-col items-center justify-center relative z-10 mt-1">
                  <span className="font-serif text-5xl text-textPrimary leading-none">
                    {readinessScore}
                  </span>
                  <span className="text-[10px] font-mono uppercase text-textMuted tracking-widest mt-1">
                    Index
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom 50/50 Widgets: Goals & Activity */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Today's Goals Checklist */}
              <div className="border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm flex flex-col justify-between min-h-[220px]">
                <div>
                  <h3 className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted mb-6 select-none">
                    Today's Goals
                  </h3>
                  <div className="flex flex-col gap-4">
                    {goals.map((g) => (
                      <label
                        key={g.id}
                        className="flex items-start gap-3 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={g.checked}
                          onChange={() => toggleGoal(g.id)}
                          className="mt-0.5 w-4 h-4 border border-[#ECEAE6] rounded-[2px] text-accent focus:ring-accent focus:ring-offset-0 cursor-pointer transition-colors"
                        />
                        <span
                          className={`text-xs font-sans leading-relaxed select-text transition-all duration-150 ${
                            g.checked
                              ? 'line-through text-textMuted opacity-50 font-normal'
                              : 'text-textPrimary group-hover:text-accent font-semibold'
                          }`}
                        >
                          {g.text}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="text-[10px] font-mono text-textMuted select-none mt-6 border-t border-[#ECEAE6] pt-3">
                  {goals.filter((g) => g.checked).length} of {goals.length} completed
                </div>
              </div>

              {/* Recent Activity Timeline Feed */}
              <div className="border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm">
                <h3 className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted mb-6 select-none">
                  Recent Activity
                </h3>

                {recentActivity.length === 0 ? (
                  <div className="py-8 text-center select-none">
                    <p className="text-textMuted italic font-serif text-sm">
                      No logs in activity feed.
                    </p>
                  </div>
                ) : (
                  <div className="relative border-l border-[#ECEAE6] ml-2 space-y-6 pb-2 select-none">
                    {recentActivity.map((act, index) => (
                      <div key={index} className="relative pl-6">
                        <div className="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-accent ring-4 ring-bgSurface" />
                        <p className="text-xs font-bold text-textPrimary leading-none">
                          {act.action}
                        </p>
                        <p className="text-2xs font-sans text-textMuted mt-1">
                          {act.detail}
                        </p>
                        <span className="text-[10px] font-mono text-textMuted block mt-1">
                          {act.time}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      </div>
    </AppLayout>
  );
}
