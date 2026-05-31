import { useState } from 'react';

interface QuestionFormProps {
  topics: Array<{ id: string; title: string }>;
  initialTitle?: string;
  initialDifficulty?: 'easy' | 'medium' | 'hard';
  initialSource?: string;
  initialTopicId?: string;
  initialNotes?: string;
  initialSolvedDate?: string;
  onSubmit: (data: {
    title: string;
    difficulty: 'easy' | 'medium' | 'hard';
    source: string | null;
    topicId: string | null;
    notes: string | null;
    solvedDate: string;
  }) => void;
  submitLabel?: string;
  isLoading?: boolean;
}

export default function QuestionForm({
  topics = [],
  initialTitle = '',
  initialDifficulty = 'medium',
  initialSource = '',
  initialTopicId = '',
  initialNotes = '',
  initialSolvedDate = new Date().toISOString().split('T')[0],
  onSubmit,
  submitLabel = 'Log Question',
  isLoading = false,
}: QuestionFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>(initialDifficulty);
  const [source, setSource] = useState(initialSource);
  const [topicId, setTopicId] = useState(initialTopicId);
  const [notes, setNotes] = useState(initialNotes);
  const [solvedDate, setSolvedDate] = useState(initialSolvedDate);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Question title is required');
      return;
    }
    if (!solvedDate) {
      setError('Solved date is required');
      return;
    }

    onSubmit({
      title: title.trim(),
      difficulty,
      source: source.trim() || null,
      topicId: topicId || null,
      notes: notes.trim() || null,
      solvedDate,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 select-text">
      {error && (
        <div className="p-3 bg-[#E05353]/10 border border-[#E05353] text-[#E05353] font-sans text-xs rounded-[2px]">
          {error}
        </div>
      )}

      {/* Field: Title */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold flex items-center gap-1 select-none">
          Question Title <span className="text-accent">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
          className="input-editorial-dark"
          placeholder="e.g. 15. 3Sum"
          autoFocus
          disabled={isLoading}
        />
      </div>

      {/* Field: Source */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold select-none">
          Source Platform
        </label>
        <input
          type="text"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="input-editorial-dark"
          placeholder="e.g. LeetCode, Codeforces"
          disabled={isLoading}
        />
      </div>

      {/* Field: Linked Topic */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold select-none">
          Linked Topic
        </label>
        <select
          value={topicId}
          onChange={(e) => setTopicId(e.target.value)}
          disabled={isLoading}
          className="h-10 px-3 bg-[#1A1E2B] border border-[#2A303F] text-textOnDark rounded-[2px] outline-none focus:border-accent text-xs font-sans select-none cursor-pointer"
        >
          <option value="">-- None (General) --</option>
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Field: Difficulty (Segmented buttons) */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold select-none">
          Difficulty
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(['easy', 'medium', 'hard'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              disabled={isLoading}
              className={`h-10 text-xs uppercase font-sans tracking-wider font-semibold rounded-[2px] border transition-colors select-none ${
                difficulty === d
                  ? 'border-accent bg-accent/10 text-accent font-bold'
                  : 'border-[#2A303F] text-textMuted hover:border-[#4B556F] hover:text-textOnDark'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Field: Solved Date */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold flex items-center gap-1 select-none">
          Solved Date <span className="text-accent">*</span>
        </label>
        <input
          type="date"
          value={solvedDate}
          onChange={(e) => setSolvedDate(e.target.value)}
          className="h-10 px-3 bg-[#1A1E2B] border border-[#2A303F] text-textOnDark rounded-[2px] outline-none focus:border-accent font-mono text-xs select-none"
          disabled={isLoading}
        />
      </div>

      {/* Field: Quick Notes */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold select-none">
          Notes / Solution Approach
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="p-3 bg-[#1A1E2B] border border-[#2A303F] text-textOnDark rounded-[2px] outline-none focus:border-accent font-sans text-xs resize-none"
          placeholder="Key takeaways, time complexity O(N log N), space complexity O(N)..."
          disabled={isLoading}
        />
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="h-10 px-6 border border-accent bg-accent text-bgDark hover:bg-transparent hover:text-accent transition-colors font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] disabled:opacity-50 disabled:cursor-not-allowed select-none"
        >
          {isLoading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
