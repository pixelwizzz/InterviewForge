import { useState } from 'react';

interface CategoryFormProps {
  initialName?: string;
  initialIcon?: string;
  onSubmit: (name: string, icon: string | null) => void;
  submitLabel?: string;
  isLoading?: boolean;
}

export default function CategoryForm({
  initialName = '',
  initialIcon = '',
  onSubmit,
  submitLabel = 'Create Category',
  isLoading = false,
}: CategoryFormProps) {
  const [name, setName] = useState(initialName);
  const [icon, setIcon] = useState(initialIcon);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    onSubmit(name.trim(), icon.trim() || null);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 select-text">
      {error && (
        <div className="p-3 bg-[#E05353]/10 border border-[#E05353] text-[#E05353] font-sans text-xs rounded-[2px]">
          {error}
        </div>
      )}

      {/* Field: Category Name */}
      <div className="flex flex-col gap-2">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold flex items-center gap-1 select-none">
          Category Name <span className="text-accent">*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          className="input-editorial-dark"
          placeholder="e.g. Data Structures & Algorithms"
          autoFocus
          disabled={isLoading}
        />
      </div>

      {/* Field: Icon / Emoji */}
      <div className="flex flex-col gap-2">
        <label className="font-sans text-xs tracking-wider uppercase text-textMuted font-semibold select-none">
          Icon (Emoji)
        </label>
        <input
          type="text"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="input-editorial-dark"
          placeholder="e.g. 🌲, 🕸️, 📊"
          maxLength={4}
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
