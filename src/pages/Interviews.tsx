import { useState, useMemo } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { useInterviews, type MockInterview } from '../hooks/useInterviews';
import Drawer from '../components/Drawer';
import InterviewForm from '../components/InterviewForm';
import { IconCalendar, IconTrash, IconAlertCircle, IconSparkles, IconChevronDown, IconChevronUp } from '@tabler/icons-react';

export default function Interviews() {
  const {
    interviews,
    isLoading,
    createInterview,
    deleteInterview,
  } = useInterviews();

  // States
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [formIsLoading, setFormIsLoading] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleOpenCreate = () => {
    setIsDrawerOpen(true);
  };

  const handleFormSubmit = async (data: {
    company: string;
    date: string;
    type: MockInterview['interview_type'];
    rating: number;
    mistakes: string | null;
    learnings: string | null;
  }) => {
    setFormIsLoading(true);
    try {
      const res = await createInterview(
        data.company,
        data.date,
        data.type,
        data.rating,
        data.mistakes,
        data.learnings
      );
      if (res.success) {
        setIsDrawerOpen(false);
      }
    } finally {
      setFormIsLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent expanding
    if (confirm('Delete this mock interview journal entry?')) {
      await deleteInterview(id);
    }
  };

  // Filter list
  const filteredInterviews = useMemo(() => {
    return interviews.filter((i) => {
      const matchesCompany = i.company.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesMistakes = i.mistakes?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLearnings = i.learnings?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCompany || matchesMistakes || matchesLearnings;
    });
  }, [interviews, searchQuery]);

  const getTypeLabel = (type: string | undefined | null) => {
    if (!type) return 'DSA';
    switch (type) {
      case 'dsa': return 'DSA';
      case 'backend': return 'Backend';
      case 'system_design': return 'Sys Design';
      case 'ml': return 'ML';
      case 'devops': return 'DevOps';
      case 'behavioral': return 'Behavioral';
      default: return type.toUpperCase();
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col select-text">
        {/* Page Header */}
        <div className="mb-8 border-b border-[#ECEAE6] pb-6 flex justify-between items-end select-none">
          <div>
            <h1 className="font-serif text-3xl text-textPrimary leading-none">
              Mock Interview Journal
            </h1>
            <p className="text-sm font-sans text-textMuted mt-2">
              {interviews.length} entries logged &middot; journaling lessons
            </p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="h-10 px-5 border border-accent text-accent bg-transparent hover:bg-accent hover:text-bgDark transition-colors font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] cursor-pointer"
          >
            + Log Interview
          </button>
        </div>

        {/* Filter / Search bar */}
        <div className="mb-6 flex bg-white border border-[#ECEAE6] p-4 rounded-[2px] shadow-sm select-text">
          <div className="w-full md:w-1/3">
            <input
              type="text"
              placeholder="Search by company, mistake, learning..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full bg-transparent border-b border-[#ECEAE6] focus:border-accent text-sm font-sans text-textPrimary placeholder-textMuted outline-none transition-colors px-1"
            />
          </div>
        </div>

        {/* Loading / Journal List */}
        {isLoading ? (
          <div className="space-y-4 select-none">
            {[1, 2].map((idx) => (
              <div key={idx} className="h-20 bg-white border border-[#ECEAE6] rounded-[2px] animate-pulse flex items-center justify-between px-6">
                <div className="h-4 w-1/3 bg-gray-200 rounded" />
                <div className="h-4 w-1/6 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : filteredInterviews.length === 0 ? (
          /* Empty State Nudge */
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-8 select-none">
            <p className="text-textMuted italic font-serif text-lg">
              Your first mock interview will tell you more than a week of solo prep.
            </p>
            <button
              onClick={handleOpenCreate}
              className="mt-6 text-xs text-accent underline tracking-wider uppercase font-semibold hover:text-[#00A385] transition-colors"
            >
              Log your first mock session now &rarr;
            </button>
          </div>
        ) : (
          /* High-Fidelity Collapsible Journal Cards */
          <div className="flex flex-col gap-4 select-text">
            {filteredInterviews.map((item) => {
              const isExpanded = expandedIds.has(item.id);

              return (
                <div
                  key={item.id}
                  onClick={() => toggleExpand(item.id)}
                  className={`group bg-white border border-[#ECEAE6] rounded-[2px] shadow-sm overflow-hidden cursor-pointer hover:border-textMuted/40 transition-all duration-200 ${
                    isExpanded ? 'ring-1 ring-accent/35 border-accent/40 shadow-md' : ''
                  }`}
                >
                  
                  {/* Collapsed Header Bar */}
                  <div className="p-5 flex items-center justify-between gap-6 select-none">
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="h-10 w-10 shrink-0 bg-[#F8F7F4] border border-[#ECEAE6] rounded-[2px] flex items-center justify-center text-textMuted font-serif font-bold text-lg">
                        {item.company.substring(0, 1).toUpperCase()}
                      </span>
                      
                      <div className="min-w-0">
                        <h3 className="font-serif text-md text-textPrimary font-semibold leading-snug truncate">
                          {item.company}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] bg-bgBase border border-[#ECEAE6] text-textMuted px-2 py-0.5 rounded-[2px] font-sans font-bold uppercase tracking-wider">
                            {getTypeLabel(item.interview_type)}
                          </span>
                          <span className="text-2xs font-mono text-textMuted flex items-center gap-1">
                            <IconCalendar size={11} /> {item.interview_date}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Ratings & Expand Chevron */}
                    <div className="flex items-center gap-5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      {/* 5-dot rating indicator */}
                      <div className="flex items-center gap-1" title={`Performance: ${item.rating}/5`}>
                        {[1, 2, 3, 4, 5].map((dot) => (
                          <div
                            key={dot}
                            className={`w-2.5 h-2.5 rounded-full ${
                              dot <= item.rating
                                ? 'bg-accent shadow-[0_0_4px_var(--accent)]'
                                : 'bg-[#E5E2DE]'
                            }`}
                          />
                        ))}
                      </div>

                      {/* sleak actions menu */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => handleDelete(item.id, e)}
                          className="p-1.5 text-textMuted hover:text-[#E05353] opacity-0 group-hover:opacity-100 transition-opacity duration-150 rounded-[2px]"
                          title="Delete entry"
                        >
                          <IconTrash size={14} />
                        </button>
                        
                        <div
                          className="text-textMuted hover:text-textPrimary p-0.5 cursor-pointer"
                          onClick={() => toggleExpand(item.id)}
                        >
                          {isExpanded ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expand-in-Place Panel containing Mistakes and Learnings */}
                  {isExpanded && (
                    <div
                      className="border-t border-[#ECEAE6] bg-[#FDFDFD] p-6 animate-slide-in select-text"
                      onClick={(e) => e.stopPropagation()} // prevent collapsing when selecting text
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                        
                        {/* Column 1: Mistakes (amber wash/border) */}
                        <div className="flex flex-col gap-3 p-4 border border-[#ECEAE6] border-l-4 border-l-[#F5A623] bg-white rounded-[2px] shadow-2xs">
                          <h4 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#F5A623] flex items-center gap-1.5 select-none">
                            <IconAlertCircle size={14} /> Mistakes & Blindspots
                          </h4>
                          <p className="text-sm font-sans text-textPrimary leading-relaxed whitespace-pre-wrap">
                            {item.mistakes || (
                              <span className="italic text-textMuted text-xs select-none">No mistakes logged. Flawless session?</span>
                            )}
                          </p>
                        </div>

                        {/* Column 2: Learnings (teal wash/border) */}
                        <div className="flex flex-col gap-3 p-4 border border-[#ECEAE6] border-l-4 border-l-[#00C4A1] bg-white rounded-[2px] shadow-2xs">
                          <h4 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#00A385] flex items-center gap-1.5 select-none">
                            <IconSparkles size={14} /> Learnings & Action Items
                          </h4>
                          <p className="text-sm font-sans text-textPrimary leading-relaxed whitespace-pre-wrap">
                            {item.learnings || (
                              <span className="italic text-textMuted text-xs select-none">No action items logged.</span>
                            )}
                          </p>
                        </div>

                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Slide-in Drawer container */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Log Mock Interview Entry"
      >
        <InterviewForm
          onSubmit={handleFormSubmit}
          isLoading={formIsLoading}
        />
      </Drawer>
    </AppLayout>
  );
}
