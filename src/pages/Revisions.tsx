import { useState, useMemo } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { useRevisions, type Revision } from '../hooks/useRevisions';
import { IconCalendar, IconHelpCircle, IconArrowLeft, IconRefresh } from '@tabler/icons-react';
import { Link } from 'react-router-dom';

export default function Revisions() {
  const {
    revisions,
    isLoading,
    completeRevision,
  } = useRevisions();

  // Flipped and Collapsing card states
  const [flippedIds, setFlippedIds] = useState<Set<string>>(new Set());
  const [collapsingIds, setCollapsingIds] = useState<Set<string>>(new Set());
  const [ratingLoading, setRatingLoading] = useState<string | null>(null);

  // Group revisions by timeline
  const groupedRevisions = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];

    const overdue: Revision[] = [];
    const today: Revision[] = [];
    const upcoming: Revision[] = [];

    revisions.forEach((r) => {
      if (r.due_date < todayStr) {
        overdue.push(r);
      } else if (r.due_date === todayStr) {
        today.push(r);
      } else {
        upcoming.push(r);
      }
    });

    return { overdue, today, upcoming };
  }, [revisions]);

  const handleFlipCard = (id: string) => {
    setFlippedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleRateRevision = async (
    revisionId: string,
    topicId: string,
    rating: 'easy' | 'medium' | 'hard'
  ) => {
    setRatingLoading(revisionId);
    try {
      // 1. Trigger card collapse animation first for premium feel
      setCollapsingIds((prev) => {
        const next = new Set(prev);
        next.add(revisionId);
        return next;
      });

      // 2. Wait briefly for collapse transition, then call backend
      await new Promise((resolve) => setTimeout(resolve, 250));

      const res = await completeRevision(revisionId, topicId, rating);
      if (!res.success) {
        // Rollback collapse if failed
        setCollapsingIds((prev) => {
          const next = new Set(prev);
          next.delete(revisionId);
          return next;
        });
        alert('Failed to update revision schedule.');
      }
    } finally {
      setRatingLoading(null);
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy': return 'text-[#00C4A1]';
      case 'medium': return 'text-[#F5A623]';
      case 'hard': return 'text-[#E05353]';
      default: return 'text-textMuted';
    }
  };

  // Render a single revision card (uses the CSS 3D flip architecture)
  const renderRevisionCard = (rev: Revision, type: 'overdue' | 'today' | 'upcoming') => {
    const isFlipped = flippedIds.has(rev.id);
    const isCollapsing = collapsingIds.has(rev.id);

    // Dynamic borders and colors
    let cardBorder = 'border-l-4 border-l-[#ECEAE6]';
    let cardBg = 'bg-white';
    let dateColor = 'text-textMuted';

    if (type === 'overdue') {
      cardBorder = 'border-l-4 border-l-[#E05353] border-y border-r border-[#ECEAE6]';
      cardBg = 'bg-[#FFF9F9]';
      dateColor = 'text-[#E05353] font-bold';
    } else if (type === 'today') {
      cardBorder = 'border-l-4 border-l-[#F5A623] border-y border-r border-[#ECEAE6]';
      cardBg = 'bg-[#FFFAF0]';
      dateColor = 'text-[#F5A623] font-bold';
    } else {
      cardBorder = 'border-l-4 border-l-[#00C4A1] border-y border-r border-[#ECEAE6]';
    }

    return (
      <div
        key={rev.id}
        className={`flip-card w-full h-[100px] transition-all duration-300 ease-out select-none ${
          isFlipped ? 'flipped' : ''
        } ${
          isCollapsing ? 'opacity-0 scale-90 max-h-0 py-0 my-0 border-0 overflow-hidden' : ''
        }`}
        style={{
          maxHeight: isCollapsing ? '0px' : '120px',
          marginBottom: isCollapsing ? '0px' : '16px',
        }}
      >
        <div className="flip-card-inner w-full h-full relative duration-500 transform-style">
          
          {/* FRONT Side: Card details and "Mark Reviewed" action */}
          <div className={`flip-card-front absolute w-full h-full rounded-[2px] p-5 shadow-sm flex items-center justify-between border-y border-r border-[#ECEAE6] ${cardBorder} ${cardBg} backface-hidden z-10`}>
            <div className="flex flex-col gap-1.5 max-w-[70%] select-text">
              <div className="flex items-center gap-2.5">
                {rev.category_icon && (
                  <span className="text-md shrink-0">{rev.category_icon}</span>
                )}
                <span className="text-2xs font-sans text-textMuted uppercase tracking-wider font-semibold">
                  {rev.category_name}
                </span>
                <span className="text-textMuted">&middot;</span>
                <span className={`text-[10px] uppercase font-sans font-bold tracking-wider ${getDifficultyColor(rev.topic_difficulty)}`}>
                  {rev.topic_difficulty}
                </span>
              </div>
              
              <Link
                to={`/topics/${rev.topic_id}`}
                className="font-serif text-md text-textPrimary hover:text-accent font-semibold tracking-tight leading-snug truncate"
              >
                {rev.topic_title}
              </Link>
            </div>

            {/* Date and Action */}
            <div className="flex items-center gap-6 select-none">
              <span className={`font-mono text-2xs flex items-center gap-1 ${dateColor}`}>
                <IconCalendar size={13} />
                {rev.due_date}
              </span>

              <button
                onClick={() => handleFlipCard(rev.id)}
                className="h-8 px-4 border border-bgDark bg-bgDark text-textOnDark hover:bg-transparent hover:text-bgDark transition-colors font-sans text-2xs tracking-wider uppercase font-bold rounded-[2px] cursor-pointer"
              >
                Mark Reviewed
              </button>
            </div>
          </div>

          {/* BACK Side: Rating option buttons */}
          <div className="flip-card-back absolute w-full h-full rounded-[2px] p-5 shadow-sm flex items-center justify-between bg-[#161A24] border border-[#2A303F] text-textOnDark backface-hidden">
            <div className="flex flex-col gap-1 max-w-[45%]">
              <span className="font-serif text-sm text-textOnDark font-semibold flex items-center gap-1.5">
                Rate Recall Confidence <IconHelpCircle size={13} className="text-textMuted" title="Click difficulty to reschedule next date" />
              </span>
              <p className="text-2xs font-sans text-textMuted leading-relaxed">
                 reschedules: Easy (+7d), Medium (+3d), Hard (+1d)
              </p>
            </div>

            {/* Rescheduling actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleFlipCard(rev.id)}
                className="p-2 text-textMuted hover:text-textOnDark hover:bg-[#2A303F] transition-colors rounded-[2px]"
                title="Cancel & Flip Back"
              >
                <IconRefresh size={14} />
              </button>

              <div className="flex gap-2">
                {(['hard', 'medium', 'easy'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => handleRateRevision(rev.id, rev.topic_id, r)}
                    disabled={ratingLoading === rev.id}
                    className={`h-9 px-5 text-2xs font-sans uppercase font-bold tracking-wider rounded-[2px] border transition-colors ${
                      r === 'easy'
                        ? 'border-accent bg-accent text-bgDark hover:bg-transparent hover:text-accent font-extrabold'
                        : r === 'medium'
                        ? 'border-accentWarm bg-accentWarm/10 text-accentWarm hover:bg-accentWarm hover:text-bgDark'
                        : 'border-[#E05353] text-[#E05353] hover:bg-[#E05353] hover:text-bgDark'
                    }`}
                  >
                    {ratingLoading === rev.id ? '...' : r}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="flex flex-col select-text">
        {/* Editorial Page Header */}
        <div className="mb-8 border-b border-[#ECEAE6] pb-6 flex justify-between items-end select-none">
          <div>
            <h1 className="font-serif text-3xl text-textPrimary leading-none">
              Revision Scheduler
            </h1>
            <p className="text-sm font-sans text-textMuted mt-2">
              {revisions.length} revisions outstanding &middot; Spaced Repetition engine active
            </p>
          </div>
          <Link
            to="/categories"
            className="h-10 px-5 border border-[#ECEAE6] hover:border-textMuted flex items-center gap-1.5 font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] transition-colors bg-white shadow-sm"
          >
            <IconArrowLeft size={14} /> Back to Categories
          </Link>
        </div>

        {/* Loading / Content panels */}
        {isLoading ? (
          <div className="space-y-4 select-none">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 bg-white border border-[#ECEAE6] rounded-[2px] animate-pulse flex items-center justify-between px-6">
                <div className="h-4 w-1/3 bg-gray-200 rounded" />
                <div className="h-4 w-1/6 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : revisions.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-8 select-none">
            <p className="text-textMuted italic font-serif text-lg">
              Nothing due. Either you're on top of it — or you're just getting started.
            </p>
            <Link
              to="/categories"
              className="mt-6 text-xs text-accent underline tracking-wider uppercase font-semibold hover:text-[#00A385] transition-colors animate-pulse"
            >
              Browse topics and rate them to start scheduling &rarr;
            </Link>
          </div>
        ) : (
          /* Main Timeline Groups */
          <div className="flex flex-col gap-8 select-text">
            
            {/* OVERDUE Section */}
            {groupedRevisions.overdue.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 select-none border-b border-[#ECEAE6] pb-2">
                  <span className="h-2 w-2 rounded-full bg-[#E05353]" />
                  <h2 className="font-sans text-2xs font-extrabold tracking-wider uppercase text-[#E05353]">
                    Overdue Revisions ({groupedRevisions.overdue.length})
                  </h2>
                </div>
                <div className="flex flex-col">
                  {groupedRevisions.overdue.map((rev) => renderRevisionCard(rev, 'overdue'))}
                </div>
              </div>
            )}

            {/* TODAY Section */}
            {groupedRevisions.today.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 select-none border-b border-[#ECEAE6] pb-2">
                  <span className="h-2 w-2 rounded-full bg-[#F5A623]" />
                  <h2 className="font-sans text-2xs font-extrabold tracking-wider uppercase text-[#F5A623]">
                    Due Today ({groupedRevisions.today.length})
                  </h2>
                </div>
                <div className="flex flex-col">
                  {groupedRevisions.today.map((rev) => renderRevisionCard(rev, 'today'))}
                </div>
              </div>
            )}

            {/* UPCOMING Section */}
            {groupedRevisions.upcoming.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 select-none border-b border-[#ECEAE6] pb-2">
                  <span className="h-2 w-2 rounded-full bg-[#00C4A1]" />
                  <h2 className="font-sans text-2xs font-extrabold tracking-wider uppercase text-textMuted">
                    Upcoming Revisions ({groupedRevisions.upcoming.length})
                  </h2>
                </div>
                <div className="flex flex-col">
                  {groupedRevisions.upcoming.map((rev) => renderRevisionCard(rev, 'upcoming'))}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </AppLayout>
  );
}
