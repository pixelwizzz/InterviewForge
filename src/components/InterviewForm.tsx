import { useState } from 'react';
import type { MockInterview } from '../hooks/useInterviews';

interface InterviewFormProps {
  onSubmit: (data: {
    company: string;
    date: string;
    type: MockInterview['interview_type'];
    rating: number;
    mistakes: string | null;
    learnings: string | null;
  }) => void;
  isLoading?: boolean;
}

const INTERVIEW_TYPES: Array<{ value: MockInterview['interview_type']; label: string }> = [
  { value: 'dsa', label: 'DSA' },
  { value: 'backend', label: 'Backend' },
  { value: 'system_design', label: 'Sys Design' },
  { value: 'ml', label: 'ML' },
  { value: 'devops', label: 'DevOps' },
  { value: 'behavioral', label: 'Behavioral' },
];

export default function InterviewForm({ onSubmit, isLoading = false }: InterviewFormProps) {
  const [company, setCompany] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<MockInterview['interview_type']>('dsa');
  const [rating, setRating] = useState(3);
  const [mistakes, setMistakes] = useState('');
  const [learnings, setLearnings] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) {
      setError('Company name is required');
      return;
    }
    if (!date) {
      setError('Interview date is required');
      return;
    }

    onSubmit({
      company: company.trim(),
      date,
      type,
      rating,
      mistakes: mistakes.trim() || null,
      learnings: learnings.trim() || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 select-text">
      {error && (
        <div className="p-3 bg-[#E05353]/10 border border-[#E05353] text-[#E05353] font-sans text-xs rounded-[2px] select-none">
          {error}
        </div>
      )}

      {/* Field: Company */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold flex items-center gap-1 select-none">
          Company Name <span className="text-accent">*</span>
        </label>
        <input
          type="text"
          value={company}
          onChange={(e) => {
            setCompany(e.target.value);
            setError(null);
          }}
          className="input-editorial-dark"
          placeholder="e.g. Google, Stripe"
          autoFocus
          disabled={isLoading}
        />
      </div>

      {/* Field: Date */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold flex items-center gap-1 select-none">
          Date Logged <span className="text-accent">*</span>
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="h-10 px-3 bg-[#1A1E2B] border border-[#2A303F] text-textOnDark rounded-[2px] outline-none focus:border-accent font-mono text-xs select-none"
          disabled={isLoading}
        />
      </div>

      {/* Field: Interview Type */}
      <div className="flex flex-col gap-1.5 select-none">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold">
          Interview Type
        </label>
        <div className="grid grid-cols-3 gap-2">
          {INTERVIEW_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setType(t.value)}
              disabled={isLoading}
              className={`h-9 text-[10px] uppercase font-sans tracking-wider font-bold rounded-[2px] border transition-colors ${
                type === t.value
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-[#2A303F] text-textMuted hover:border-[#4B556F] hover:text-textOnDark'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Field: Rating (1-5 Star interactive dots!) */}
      <div className="flex flex-col gap-1.5 select-none">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold">
          Performance Rating
        </label>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              disabled={isLoading}
              className="p-1 cursor-pointer transition-transform duration-100 hover:scale-125"
            >
              <div
                className={`w-4.5 h-4.5 rounded-full border transition-all ${
                  star <= rating
                    ? 'bg-accent border-accent shadow-[0_0_6px_var(--accent)]'
                    : 'border-[#2A303F] bg-transparent'
                }`}
              />
            </button>
          ))}
          <span className="font-mono text-2xs text-textMuted ml-2 uppercase">
            {rating} of 5
          </span>
        </div>
      </div>

      {/* Field: Mistakes */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-[#F5A623] font-semibold select-none">
          Mistakes Made / Blindspots
        </label>
        <textarea
          value={mistakes}
          onChange={(e) => setMistakes(e.target.value)}
          rows={3}
          className="p-3 bg-[#1A1E2B] border border-[#2A303F] text-textOnDark rounded-[2px] outline-none focus:border-[#F5A623] font-sans text-xs resize-none"
          placeholder="e.g. Overcomplicated the binary trees recursion; failed to mention load balancer health checks..."
          disabled={isLoading}
        />
      </div>

      {/* Field: Key Learnings */}
      <div className="flex flex-col gap-1.5">
        <label className="font-sans text-xs tracking-wider uppercase text-accent font-semibold select-none">
          Key Learnings / Direct Action items
        </label>
        <textarea
          value={learnings}
          onChange={(e) => setLearnings(e.target.value)}
          rows={3}
          className="p-3 bg-[#1A1E2B] border border-[#2A303F] text-textOnDark rounded-[2px] outline-none focus:border-accent font-sans text-xs resize-none"
          placeholder="e.g. Read about LSM-tree indexes; practice 3 behavioral stories using STAR..."
          disabled={isLoading}
        />
      </div>

      {/* Submit Button */}
      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="h-10 px-6 border border-accent bg-accent text-bgDark hover:bg-transparent hover:text-accent transition-colors font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] disabled:opacity-50 disabled:cursor-not-allowed select-none"
        >
          {isLoading ? 'Saving...' : 'Log Interview'}
        </button>
      </div>
    </form>
  );
}
