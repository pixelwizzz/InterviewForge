import { useState } from 'react';

interface TopicFormProps {
  initialTitle?: string;
  initialDifficulty?: 'easy' | 'medium' | 'hard';
  initialStatus?: 'not_started' | 'learning' | 'practicing' | 'mastered';
  onSubmit: (title: string, difficulty: 'easy' | 'medium' | 'hard', status: 'not_started' | 'learning' | 'practicing' | 'mastered') => void;
  submitLabel?: string;
  isLoading?: boolean;
}

export default function TopicForm({
  initialTitle = '',
  initialDifficulty = 'medium',
  initialStatus = 'not_started',
  onSubmit,
  submitLabel = 'Create Topic',
  isLoading = false,
}: TopicFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>(initialDifficulty);
  const [status, setStatus] = useState<'not_started' | 'learning' | 'practicing' | 'mastered'>(initialStatus);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    onSubmit(title.trim(), difficulty, status);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 select-text">
      {error && (
        <div className="p-3 bg-[#E05353]/10 border border-[#E05353] text-[#E05353] font-sans text-xs rounded-[2px]">
          {error}
        </div>
      )}

      {/* Field: Topic Title */}
      <div className="flex flex-col gap-2">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold flex items-center gap-1 select-none">
          Topic Title <span className="text-accent">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
          className="input-editorial-dark"
          placeholder="e.g. Graph Depth First Search"
          autoFocus
          disabled={isLoading}
        />
      </div>

      {/* Field: Difficulty (Segmented / Buttons layout matches premium look) */}
      <div className="flex flex-col gap-2">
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

      {/* Field: Initial Status */}
      <div className="flex flex-col gap-2">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold select-none">
          Status
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'not_started' | 'learning' | 'practicing' | 'mastered')}
          disabled={isLoading}
          className="h-10 px-3 bg-[#1A1E2B] border border-[#2A303F] text-textOnDark rounded-[2px] outline-none focus:border-accent text-xs font-sans font-medium uppercase tracking-wider select-none cursor-pointer"
        >
          <option value="not_started">Not Started</option>
          <option value="learning">Learning</option>
          <option value="practicing">Practicing</option>
          <option value="mastered">Mastered</option>
        </select>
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
