import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useCategories, type Category } from '../hooks/useCategories';
import Drawer from '../components/Drawer';
import CategoryForm from '../components/CategoryForm';
import { IconEdit, IconTrash, IconArrowRight } from '@tabler/icons-react';

export default function Categories() {
  const {
    categories,
    isLoading,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useCategories();

  // Drawer states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formIsLoading, setFormIsLoading] = useState(false);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setIsDrawerOpen(true);
  };

  const handleFormSubmit = async (name: string, icon: string | null) => {
    setFormIsLoading(true);
    try {
      if (editingCategory) {
        const res = await updateCategory(editingCategory.id, name, icon);
        if (res.success) setIsDrawerOpen(false);
      } else {
        const res = await createCategory(name, icon);
        if (res.success) setIsDrawerOpen(false);
      }
    } finally {
      setFormIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this category? All topics within will be permanently deleted.')) {
      await deleteCategory(id);
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col select-text">
        {/* Editorial Page Header */}
        <div className="mb-8 border-b border-[#ECEAE6] pb-6 flex justify-between items-end">
          <div>
            <h1 className="font-serif text-3xl text-textPrimary leading-none">
              Categories
            </h1>
            <p className="text-sm font-sans text-textMuted mt-2">
              {categories.length} categories &middot; {categories.reduce((acc, cat) => acc + cat.topics_count, 0)} topics total
            </p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="h-10 px-5 border border-accent text-accent bg-transparent hover:bg-accent hover:text-bgDark transition-colors font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] select-none"
          >
            + New Category
          </button>
        </div>

        {/* Loading state */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 select-none">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 bg-[#1A1E2B] border border-[#2A303F] rounded-[2px] p-6 animate-pulse flex flex-col justify-between">
                <div>
                  <div className="h-6 w-2/3 bg-gray-700/50 rounded mb-4" />
                  <div className="h-3 w-1/3 bg-gray-700/50 rounded" />
                </div>
                <div>
                  <div className="h-1 w-full bg-gray-700/30 rounded mb-2" />
                  <div className="h-3 w-1/4 bg-gray-700/50 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          /* Empty state styling from design doc */
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-8 select-none">
            <p className="text-textMuted italic font-serif text-lg">
              You haven't mapped your preparation yet. That's the first thing to fix.
            </p>
            <button
              onClick={handleOpenCreate}
              className="mt-6 text-xs text-accent underline tracking-wider uppercase font-semibold hover:text-[#00A385] transition-colors"
            >
              Set up your first category &rarr;
            </button>
          </div>
        ) : (
          /* 3-column responsive grid of dark category cards */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 select-text">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="group relative h-48 bg-[#1A1E2B] border border-[#2A303F] rounded-[2px] p-6 flex flex-col justify-between shadow-md hover:border-accent/40 transition-all duration-200"
              >
                {/* Edit/Delete Actions (Hover Reveal) */}
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 select-none">
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="p-1 text-textMuted hover:text-accent transition-colors"
                    title="Edit Category"
                  >
                    <IconEdit size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="p-1 text-textMuted hover:text-[#E05353] transition-colors"
                    title="Delete Category"
                  >
                    <IconTrash size={14} />
                  </button>
                </div>

                {/* Card Title & Icon */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    {cat.icon && (
                      <span className="text-xl" role="img" aria-label="Category icon">
                        {cat.icon}
                      </span>
                    )}
                    <h3 className="font-serif text-lg text-textOnDark tracking-tight leading-snug max-w-[80%] truncate">
                      {cat.name}
                    </h3>
                  </div>
                  <p className="text-2xs font-mono text-textMuted tracking-wider uppercase">
                    {cat.topics_count} {cat.topics_count === 1 ? 'topic' : 'topics'}
                  </p>
                </div>

                {/* Card Progress Metrics */}
                <div className="w-full">
                  {/* 3px Progress track */}
                  <div className="h-[3px] w-full bg-[#2A303F] rounded-[1px] mb-3 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-accent to-[#00A385] transition-all duration-500 ease-out"
                      style={{ width: `${cat.completion_percentage}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="font-mono text-2xs text-textMuted tracking-wider">
                      {cat.completion_percentage}% MASTERED
                    </span>
                    <Link
                      to={`/categories/${cat.id}`}
                      className="inline-flex items-center gap-1 font-sans text-2xs uppercase tracking-wider text-accent font-semibold hover:gap-2 transition-all duration-150 select-none"
                    >
                      View Topics <IconArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Slide-in Drawer Container */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={editingCategory ? 'Edit Category' : 'New Category'}
      >
        <CategoryForm
          initialName={editingCategory?.name}
          initialIcon={editingCategory?.icon || undefined}
          onSubmit={handleFormSubmit}
          submitLabel={editingCategory ? 'Save Changes' : 'Create Category'}
          isLoading={formIsLoading}
        />
      </Drawer>
    </AppLayout>
  );
}
