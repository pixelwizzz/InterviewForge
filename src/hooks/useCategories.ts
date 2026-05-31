import { useState, useEffect, useCallback } from 'react';
import { getInsforgeClient } from '../lib/insforge';
import { useAuth } from '../lib/auth-context';

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  created_at: string;
  topics_count: number;
  completed_count: number; // topics with status = 'mastered'
  completion_percentage: number;
}

interface DbCategory {
  id: string;
  name: string;
  icon: string | null;
  created_at: string;
  topics?: Array<{ id: string; status: string }>;
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { viewer } = useAuth();

  const fetchCategories = useCallback(async () => {
    if (!viewer.isAuthenticated || !viewer.id) {
      setCategories([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const insforge = getInsforgeClient();

      // Relational select to get all categories and their topics' status
      const { data, error: dbError } = await insforge.database
        .from('categories')
        .select('*, topics(id, status)')
        .eq('user_id', viewer.id)
        .order('created_at', { ascending: true });

      if (dbError) throw dbError;

      if (data) {
        const dbCats = data as DbCategory[];
        const mapped: Category[] = dbCats.map((cat) => {
          const topics = cat.topics || [];
          const total = topics.length;
          const completed = topics.filter((t) => t.status === 'mastered').length;
          const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

          return {
            id: cat.id,
            name: cat.name,
            icon: cat.icon || null,
            created_at: cat.created_at,
            topics_count: total,
            completed_count: completed,
            completion_percentage: percent,
          };
        });
        setCategories(mapped);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch categories.');
    } finally {
      setIsLoading(false);
    }
  }, [viewer.isAuthenticated, viewer.id]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const createCategory = async (name: string, icon: string | null = null) => {
    if (!viewer.id) return { success: false, error: 'Unauthorized' };
    try {
      const insforge = getInsforgeClient();
      const { error: dbError } = await insforge.database
        .from('categories')
        .insert([{ user_id: viewer.id, name, icon }])
        .select();

      if (dbError) throw dbError;

      await fetchCategories();
      return { success: true };
    } catch (err) {
      console.error('Error creating category:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to create category.' };
    }
  };

  const updateCategory = async (id: string, name: string, icon: string | null = null) => {
    if (!viewer.id) return { success: false, error: 'Unauthorized' };
    try {
      const insforge = getInsforgeClient();
      const { error: dbError } = await insforge.database
        .from('categories')
        .update({ name, icon })
        .eq('id', id)
        .eq('user_id', viewer.id)
        .select();

      if (dbError) throw dbError;

      await fetchCategories();
      return { success: true };
    } catch (err) {
      console.error('Error updating category:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update category.' };
    }
  };

  const deleteCategory = async (id: string) => {
    if (!viewer.id) return { success: false, error: 'Unauthorized' };
    try {
      const insforge = getInsforgeClient();
      const { error: dbError } = await insforge.database
        .from('categories')
        .delete()
        .eq('id', id)
        .eq('user_id', viewer.id);

      if (dbError) throw dbError;

      await fetchCategories();
      return { success: true };
    } catch (err) {
      console.error('Error deleting category:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete category.' };
    }
  };

  return {
    categories,
    isLoading,
    error,
    refresh: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
