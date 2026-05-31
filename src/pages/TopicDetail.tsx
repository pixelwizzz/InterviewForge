import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useTopicDetail } from '../hooks/useTopics';
import { IconArrowLeft, IconCalendar, IconFileText, IconCircleCheck, IconHelpCircle, IconDeviceFloppy, IconExternalLink } from '@tabler/icons-react';
import { calculateNextRevisionDate } from '../lib/spacedRepetition';
import { getInsforgeClient } from '../lib/insforge';

// Custom Markdown to HTML Regex Parser
function parseMarkdown(md: string): string {
  if (!md.trim()) {
    return '<p class="italic text-textMuted text-sm font-sans">No notes written yet. Toggle the editor to compile notes.</p>';
  }

  let html = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Headings
  html = html.replace(/^### (.*$)/gim, '<h3 class="font-serif text-md text-textPrimary mt-4 mb-2 font-bold">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 class="font-serif text-lg text-textPrimary mt-5 mb-3 border-b pb-1 border-[#ECEAE6]">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 class="font-serif text-xl text-textPrimary mt-6 mb-4 font-bold">$1</h1>');

  // Bold & Italic
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-textPrimary">$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em class="italic">$1</em>');

  // Code Blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre class="bg-bgDark text-textOnDark p-4 rounded-[2px] font-mono text-xs my-4 overflow-x-auto select-text">$1</pre>');
  // Inline Code
  html = html.replace(/`(.*?)`/g, '<code class="bg-[#ECEAE6] px-1 py-0.5 rounded-[2px] font-mono text-xs text-accentWarm font-semibold">$1</code>');

  // Blockquotes
  html = html.replace(/^> (.*$)/gim, '<blockquote class="border-l-4 border-accent pl-3 italic text-textMuted my-3">$1</blockquote>');

  // Bullet lists
  html = html.replace(/^- (.*$)/gim, '<li class="list-disc ml-5 mb-1 text-sm text-textPrimary">$1</li>');
  html = html.replace(/^\* (.*$)/gim, '<li class="list-disc ml-5 mb-1 text-sm text-textPrimary">$1</li>');

  // Links
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-accent underline hover:text-[#00A385] transition-colors inline-flex items-center gap-0.5">$1 <svg class="inline" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg></a>');

  // Paragraphs
  html = html.split('\n\n').map(p => {
    const trimmed = p.trim();
    if (trimmed.startsWith('<h') || trimmed.startsWith('<li') || trimmed.startsWith('<pre') || trimmed.startsWith('<blockquote')) {
      return p;
    }
    return `<p class="mb-3 leading-relaxed text-sm text-textPrimary font-sans">${p.replace(/\n/g, '<br/>')}</p>`;
  }).join('\n');

  return html;
}

export default function TopicDetail() {
  const { id: topicId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    topic,
    questions: rawQuestions,
    isLoading,
    updateTopic,
    deleteTopic,
    refresh,
  } = useTopicDetail(topicId);

  // States
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('preview');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [ratingLoading, setRatingLoading] = useState<string | null>(null);

  // Synced state when topic loads
  useEffect(() => {
    if (topic) {
      setNotes(topic.notes || '');
      setHasUnsavedChanges(false);
    }
  }, [topic]);

  const handleNotesChange = (val: string) => {
    setNotes(val);
    setHasUnsavedChanges(true);
  };

  const handleSaveNotes = async () => {
    setIsSaving(true);
    try {
      await updateTopic({ notes });
      setHasUnsavedChanges(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (newStatus: 'not_started' | 'learning' | 'practicing' | 'mastered') => {
    await updateTopic({ status: newStatus });
  };

  const handleDifficultyChange = async (newDiff: 'easy' | 'medium' | 'hard') => {
    await updateTopic({ difficulty: newDiff });
  };

  const handleRateTopic = async (rating: 'easy' | 'medium' | 'hard') => {
    if (!topic || !topicId) return;
    setRatingLoading(rating);
    try {
      const insforge = getInsforgeClient();
      
      // 1. Fetch current revision count for this topic
      const { data: revCount, error: countError } = await insforge.database
        .from('revisions')
        .select('id', { count: 'exact' })
        .eq('topic_id', topicId)
        .is('completed_at', null);

      if (countError) throw countError;

      // Calculate next due date
      const nextDue = calculateNextRevisionDate(rating, revCount?.length || 0);

      // 2. Insert new revision record
      const { error: revError } = await insforge.database
        .from('revisions')
        .insert([{
          user_id: topic.user_id,
          topic_id: topicId,
          due_date: nextDue,
          rating,
        }]);

      if (revError) throw revError;

      // 3. Update the topic's next revision date
      await updateTopic({ next_revision_date: nextDue });
      await refresh();
    } catch (err) {
      console.error('Error rating topic:', err);
      alert('Failed to rate revision.');
    } finally {
      setRatingLoading(null);
    }
  };

  const handleDelete = async () => {
    if (confirm('Delete this topic permanently? This action cannot be undone.')) {
      const res = await deleteTopic();
      if (res.success) {
        navigate(`/categories/${topic?.category_id}`);
      }
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex flex-col gap-6 select-none animate-pulse">
          <div className="h-6 w-1/4 bg-gray-200 rounded" />
          <div className="h-10 w-2/3 bg-gray-200 rounded" />
          <div className="grid grid-cols-3 gap-6 mt-4">
            <div className="col-span-2 h-96 bg-gray-200 rounded" />
            <div className="h-48 bg-gray-200 rounded" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!topic) {
    return (
      <AppLayout>
        <div className="text-center p-8 select-none">
          <h2 className="font-serif text-2xl text-[#E05353] mb-4">Topic not found</h2>
          <Link to="/categories" className="text-accent underline font-semibold">
            Back to Categories
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col select-text">
        {/* Breadcrumbs */}
        <div className="mb-6 flex justify-between items-center select-none">
          <div className="flex items-center gap-2">
            <Link
              to={`/categories/${topic.category_id}`}
              className="inline-flex items-center gap-1 font-sans text-2xs uppercase tracking-wider text-textMuted hover:text-textPrimary transition-colors"
            >
              <IconArrowLeft size={12} /> {topic.category_name || 'Topics'}
            </Link>
            <span className="text-textMuted">/</span>
            <span className="font-sans text-2xs uppercase tracking-wider text-accent font-semibold">
              {topic.title}
            </span>
          </div>

          <button
            onClick={handleDelete}
            className="font-sans text-2xs uppercase tracking-wider text-textMuted hover:text-[#E05353] font-semibold transition-colors"
          >
            Delete Topic
          </button>
        </div>

        {/* Title & Status Segmented Row */}
        <div className="mb-8 flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
          <div>
            <h1 className="font-serif text-3xl text-textPrimary leading-tight tracking-tight">
              {topic.title}
            </h1>
          </div>

          {/* Controls Segment */}
          <div className="flex flex-wrap items-center gap-6 select-none">
            {/* Difficulty Toggle */}
            <div className="flex flex-col gap-1.5">
              <span className="text-2xs font-sans font-bold uppercase tracking-wider text-textMuted">Difficulty</span>
              <div className="flex bg-[#ECEAE6] p-0.5 rounded-[2px]">
                {(['easy', 'medium', 'hard'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => handleDifficultyChange(d)}
                    className={`px-3 py-1 text-2xs font-sans uppercase font-bold tracking-wider rounded-[2px] transition-colors ${
                      topic.difficulty === d
                        ? 'bg-bgDark text-textOnDark font-extrabold'
                        : 'text-textMuted hover:text-textPrimary'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Status Selector */}
            <div className="flex flex-col gap-1.5">
              <span className="text-2xs font-sans font-bold uppercase tracking-wider text-textMuted">Preparation Status</span>
              <div className="flex bg-[#ECEAE6] p-0.5 rounded-[2px]">
                {(['not_started', 'learning', 'practicing', 'mastered'] as const).map((s) => {
                  const label = s.replace('_', ' ');
                  return (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(s)}
                      className={`px-3 py-1 text-2xs font-sans uppercase font-bold tracking-wider rounded-[2px] transition-colors ${
                        topic.status === s
                          ? 'bg-accent text-bgDark font-extrabold'
                          : 'text-textMuted hover:text-textPrimary'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start select-text">
          
          {/* LEFT: Markdown Notes & Questions (2/3 width) */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            
            {/* Editor Workspace Container */}
            <div className="bg-white border border-[#ECEAE6] rounded-[2px] overflow-hidden shadow-sm flex flex-col">
              
              {/* Tab Selector & Controls */}
              <div className="h-12 bg-[#F8F7F4] border-b border-[#ECEAE6] px-4 flex items-center justify-between select-none">
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab('preview')}
                    className={`h-12 px-4 inline-flex items-center gap-1.5 font-sans text-2xs uppercase tracking-wider font-bold border-b-2 transition-colors ${
                      activeTab === 'preview'
                        ? 'border-accent text-textPrimary'
                        : 'border-transparent text-textMuted hover:text-textPrimary'
                    }`}
                  >
                    <IconFileText size={14} /> Compiled Notes
                  </button>
                  <button
                    onClick={() => setActiveTab('write')}
                    className={`h-12 px-4 inline-flex items-center gap-1.5 font-sans text-2xs uppercase tracking-wider font-bold border-b-2 transition-colors ${
                      activeTab === 'write'
                        ? 'border-accent text-textPrimary'
                        : 'border-transparent text-textMuted hover:text-textPrimary'
                    }`}
                  >
                    <svg className="shrink-0" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                    Edit Markdown
                  </button>
                </div>

                {/* Save Button & Indicators */}
                <div className="flex items-center gap-3">
                  {hasUnsavedChanges && (
                    <span className="font-mono text-2xs text-[#F5A623] italic uppercase tracking-wider animate-pulse">
                      Unsaved changes
                    </span>
                  )}
                  <button
                    onClick={handleSaveNotes}
                    disabled={isSaving || !hasUnsavedChanges}
                    className={`h-8 px-4 rounded-[2px] font-sans text-2xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-colors border select-none ${
                      hasUnsavedChanges
                        ? 'border-accent bg-accent text-bgDark hover:bg-transparent hover:text-accent cursor-pointer'
                        : 'border-[#ECEAE6] text-textMuted bg-transparent cursor-not-allowed'
                    }`}
                  >
                    <IconDeviceFloppy size={12} />
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>

              {/* Editor Workspace Panel */}
              <div className="p-6">
                {activeTab === 'write' ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-2xs font-mono text-textMuted tracking-wider uppercase mb-1 select-none">
                      Monospace Sandbox &middot; Markdown supported
                    </p>
                    <textarea
                      value={notes}
                      onChange={(e) => handleNotesChange(e.target.value)}
                      rows={18}
                      className="w-full p-4 bg-[#FDFDFD] border-l-2 border-accent border-y-0 border-r-0 outline-none font-mono text-sm leading-relaxed text-textPrimary placeholder-textMuted focus:bg-[#FFFFFF]"
                      placeholder="# Markdown Notes Title&#10;&#10;## Key Algorithm Logic&#10;- Use a fast-slow pointer pattern...&#10;&#10;```&#10;// Code block here&#10;function solve() { ... }&#10;```"
                    />
                  </div>
                ) : (
                  /* Live compiled markup preview */
                  <div
                    className="prose prose-neutral max-w-none min-h-[360px] select-text select-content"
                    dangerouslySetInnerHTML={{ __html: parseMarkdown(notes) }}
                  />
                )}
              </div>
            </div>

            {/* Solved Questions Section */}
            <div className="bg-white border border-[#ECEAE6] rounded-[2px] p-6 shadow-sm flex flex-col gap-4">
              <h3 className="font-serif text-lg text-textPrimary tracking-tight border-b border-[#ECEAE6] pb-3 select-none">
                Linked Solved Questions
              </h3>

              {rawQuestions.length === 0 ? (
                <div className="py-6 text-center select-none">
                  <p className="text-textMuted italic font-serif text-sm">
                    No questions logged for this topic yet. Theory is useless without practice.
                  </p>
                  <Link
                    to="/questions"
                    className="mt-4 inline-block text-2xs font-sans text-accent font-semibold uppercase tracking-wider hover:underline"
                  >
                    Log solved question &rarr;
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {rawQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="p-4 border border-[#ECEAE6] rounded-[2px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-textMuted/40 transition-colors"
                    >
                      <div>
                        <h4 className="font-sans text-sm font-semibold text-textPrimary">
                          {q.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1 select-none">
                          {q.source && (
                            <span className="text-[10px] font-mono text-textMuted uppercase border border-[#ECEAE6] px-1 rounded-[1px]">
                              {q.source}
                            </span>
                          )}
                          <span className={`text-[10px] uppercase font-sans font-semibold ${
                            q.difficulty === 'easy' ? 'text-[#00C4A1]' : q.difficulty === 'medium' ? 'text-[#F5A623]' : 'text-[#E05353]'
                          }`}>
                            {q.difficulty}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 select-none">
                        <span className="font-mono text-2xs text-textMuted">
                          Solved: {q.solved_date}
                        </span>
                        <Link
                          to="/questions"
                          className="text-textMuted hover:text-accent transition-colors"
                          title="View in tracker"
                        >
                          <IconExternalLink size={14} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Spaced Repetition Revision Panel (1/3 width, sticky) */}
          <div className="lg:col-span-1 lg:sticky lg:top-24 flex flex-col gap-6 select-none">
            <div className="bg-[#1A1E2B] border border-[#2A303F] rounded-[2px] p-6 shadow-md text-textOnDark flex flex-col gap-5">
              
              <div className="flex items-center gap-2 border-b border-[#2A303F] pb-3">
                <IconCircleCheck size={18} className="text-accent" />
                <h3 className="font-serif text-md text-textOnDark font-semibold">
                  Spaced Repetition
                </h3>
              </div>

              {/* Next Revision Indicator */}
              <div className="flex flex-col gap-1">
                <span className="font-sans text-2xs uppercase tracking-wider text-textMuted font-bold">
                  Next Revision Date
                </span>
                {topic.next_revision_date ? (
                  <div className="flex items-center gap-2 text-accent mt-1">
                    <IconCalendar size={18} />
                    <span className="font-mono text-md font-bold tracking-wide">
                      {topic.next_revision_date}
                    </span>
                  </div>
                ) : (
                  <span className="italic font-sans text-2xs text-textMuted mt-1">
                    Not scheduled yet. Rate below to initialize.
                  </span>
                )}
              </div>

              <div className="border-t border-[#2A303F] pt-4 flex flex-col gap-3">
                <span className="font-sans text-2xs uppercase tracking-wider text-textMuted font-bold flex items-center gap-1">
                  Rate Your Recall <IconHelpCircle size={12} title="Spaced repetition scheduler" />
                </span>

                <p className="text-2xs font-sans text-textMuted leading-relaxed">
                  How well did you recall this topic's concepts today? This rating shifts the next scheduled date.
                </p>

                {/* Spaced Repetition Buttons */}
                <div className="flex flex-col gap-2 mt-2">
                  {(['hard', 'medium', 'easy'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => handleRateTopic(r)}
                      disabled={Boolean(ratingLoading)}
                      className={`h-10 text-xs font-sans uppercase font-bold tracking-wider rounded-[2px] border transition-colors select-none flex items-center justify-center gap-1.5 ${
                        r === 'easy'
                          ? 'border-accent bg-accent text-bgDark hover:bg-transparent hover:text-accent font-extrabold'
                          : r === 'medium'
                          ? 'border-accentWarm bg-accentWarm/10 text-accentWarm hover:bg-accentWarm hover:text-bgDark'
                          : 'border-[#E05353] text-[#E05353] hover:bg-[#E05353] hover:text-bgDark'
                      }`}
                    >
                      {ratingLoading === r ? 'Scheduling...' : r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
