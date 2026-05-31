import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useTopicsList } from '../hooks/useTopics';
import Drawer from '../components/Drawer';
import TopicForm from '../components/TopicForm';
import { IconArrowLeft, IconTrash, IconCalendar, IconBook } from '@tabler/icons-react';
import { getInsforgeClient } from '../lib/insforge';

export default function TopicsList() {
  const { id: categoryId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    topics,
    categoryName,
    isLoading,
    createTopic,
    refresh,
  } = useTopicsList(categoryId);

  // States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [formIsLoading, setFormIsLoading] = useState(false);

  const handleCreateTopic = async (
    title: string,
    difficulty: 'easy' | 'medium' | 'hard',
    status: 'not_started' | 'learning' | 'practicing' | 'mastered'
  ) => {
    setFormIsLoading(true);
    try {
      const res = await createTopic(title, difficulty, status);
      if (res.success) {
        setIsDrawerOpen(false);
      }
    } finally {
      setFormIsLoading(false);
    }
  };

  const handleDeleteTopic = async (topicId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent navigation
    if (confirm('Are you sure you want to delete this topic? All solved questions linked to it will be unlinked.')) {
      try {
        const insforge = getInsforgeClient();
        const { error } = await insforge.database
          .from('topics')
          .delete()
          .eq('id', topicId);

        if (error) throw error;
        await refresh();
      } catch (err) {
        console.error('Error deleting topic:', err);
        alert('Failed to delete topic.');
      }
    }
  };

  // Filter logic
  const filteredTopics = topics.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !statusFilter || t.status === statusFilter;
    const matchesDifficulty = !difficultyFilter || t.difficulty === difficultyFilter;
    return matchesSearch && matchesStatus && matchesDifficulty;
  });

  const getDifficultyStyles = (diff: string) => {
    switch (diff) {
      case 'easy':
        return { dot: 'bg-[#00C4A1]', text: 'text-[#00C4A1]' };
      case 'medium':
        return { dot: 'bg-[#F5A623]', text: 'text-[#F5A623]' };
      case 'hard':
        return { dot: 'bg-[#E05353]', text: 'text-[#E05353]' };
      default:
        return { dot: 'bg-textMuted', text: 'text-textMuted' };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'not_started':
        return { label: 'Not Started', style: 'border-[#2A303F] text-textMuted' };
      case 'learning':
        return { label: 'Learning', style: 'border-accent/40 text-accent bg-accent/5' };
      case 'practicing':
        return { label: 'Practicing', style: 'border-accentWarm/40 text-accentWarm bg-accentWarm/5' };
      case 'mastered':
        return { label: 'Mastered', style: 'border-accent bg-accent text-bgDark font-bold' };
      default:
        return { label: 'Unknown', style: 'border-transparent text-textMuted' };
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col select-text">
        {/* Breadcrumb Navigation & Header */}
        <div className="mb-8 border-b border-[#ECEAE6] pb-6">
          <div className="flex items-center gap-2 mb-3">
            <Link
              to="/categories"
              className="inline-flex items-center gap-1 font-sans text-2xs uppercase tracking-wider text-textMuted hover:text-textPrimary transition-colors select-none"
            >
              <IconArrowLeft size={12} /> Categories
            </Link>
            <span className="text-textMuted">/</span>
            <span className="font-sans text-2xs uppercase tracking-wider text-accent font-semibold select-none">
              {categoryName || 'Loading...'}
            </span>
          </div>

          <div className="flex justify-between items-end">
            <div>
              <h1 className="font-serif text-3xl text-textPrimary leading-none">
                {categoryName || 'Topics'}
              </h1>
              <p className="text-sm font-sans text-textMuted mt-2">
                {filteredTopics.length} topics &middot; {topics.filter((t) => t.status === 'mastered').length} mastered
              </p>
            </div>
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="h-10 px-5 border border-accent text-accent bg-transparent hover:bg-accent hover:text-bgDark transition-colors font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] select-none"
            >
              + New Topic
            </button>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="mb-6 flex flex-col md:flex-row gap-4 items-center justify-between bg-white border border-[#ECEAE6] p-4 rounded-[2px] select-text shadow-sm">
          {/* Search */}
          <div className="w-full md:w-1/3">
            <input
              type="text"
              placeholder="Search topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full bg-transparent border-b border-[#ECEAE6] focus:border-accent text-sm font-sans text-textPrimary placeholder-textMuted outline-none transition-colors px-1"
            />
          </div>

          {/* Select Dropdowns */}
          <div className="w-full md:w-auto flex flex-wrap gap-3 items-center select-none">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 bg-transparent border border-[#ECEAE6] hover:border-textMuted text-xs font-sans rounded-[2px] outline-none cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="not_started">Not Started</option>
              <option value="learning">Learning</option>
              <option value="practicing">Practicing</option>
              <option value="mastered">Mastered</option>
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="h-10 px-3 bg-transparent border border-[#ECEAE6] hover:border-textMuted text-xs font-sans rounded-[2px] outline-none cursor-pointer"
            >
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Loading state */}
        {isLoading ? (
          <div className="space-y-3 select-none">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-white border border-[#ECEAE6] rounded-[2px] animate-pulse flex items-center justify-between px-6">
                <div className="h-4 w-1/3 bg-gray-200 rounded" />
                <div className="h-4 w-1/6 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : filteredTopics.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-8 select-none">
            <p className="text-textMuted italic font-serif text-lg">
              You haven't mapped your topics for this category yet. That's the first thing to fix.
            </p>
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="mt-6 text-xs text-accent underline tracking-wider uppercase font-semibold hover:text-[#00A385] transition-colors"
            >
              Add your first topic &rarr;
            </button>
          </div>
        ) : (
          /* Topics Table List */
          <div className="bg-white border border-[#ECEAE6] rounded-[2px] overflow-hidden shadow-sm select-text">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F7F4] border-b border-[#ECEAE6] select-none">
                    <th className="p-4 pl-6 font-sans text-2xs font-bold tracking-wider uppercase text-textMuted">
                      Topic Title
                    </th>
                    <th className="p-4 font-sans text-2xs font-bold tracking-wider uppercase text-textMuted w-32">
                      Difficulty
                    </th>
                    <th className="p-4 font-sans text-2xs font-bold tracking-wider uppercase text-textMuted w-36">
                      Status
                    </th>
                    <th className="p-4 font-sans text-2xs font-bold tracking-wider uppercase text-textMuted w-44">
                      Next Revision
                    </th>
                    <th className="p-4 pr-6 w-20 text-right" />
                  </tr>
                </thead>
                <tbody>
                  {filteredTopics.map((topic, index) => {
                    const diffStyle = getDifficultyStyles(topic.difficulty);
                    const statusVal = getStatusLabel(topic.status);

                    return (
                      <tr
                        key={topic.id}
                        onClick={() => navigate(`/topics/${topic.id}`)}
                        className={`group cursor-pointer transition-colors duration-150 ${
                          index % 2 === 0 ? 'bg-white' : 'bg-[#FDFDFD]'
                        } border-b border-[#ECEAE6]/70 hover:bg-[#F5F4F0]/40`}
                      >
                        {/* Topic Title */}
                        <td className="p-4 pl-6 font-sans text-sm font-semibold text-textPrimary group-hover:text-accent transition-colors">
                          <div className="flex items-center gap-3">
                            <IconBook size={16} className="text-textMuted shrink-0" />
                            <span>{topic.title}</span>
                          </div>
                        </td>

                        {/* Difficulty */}
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${diffStyle.dot}`} />
                            <span className={`font-sans text-xs uppercase tracking-wider font-semibold ${diffStyle.text}`}>
                              {topic.difficulty}
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="p-4">
                          <span className={`inline-block px-2.5 py-0.5 border text-[10px] uppercase font-sans tracking-wider font-bold rounded-[2px] ${statusVal.style}`}>
                            {statusVal.label}
                          </span>
                        </td>

                        {/* Next Revision Date */}
                        <td className="p-4 text-xs font-mono text-textMuted">
                          {topic.next_revision_date ? (
                            <div className="flex items-center gap-1.5">
                              <IconCalendar size={13} />
                              <span>{topic.next_revision_date}</span>
                            </div>
                          ) : (
                            <span className="italic font-sans text-2xs">Not scheduled</span>
                          )}
                        </td>

                        {/* Actions menu (reveal on hover) */}
                        <td className="p-4 pr-6 text-right select-none">
                          <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                            <button
                              onClick={(e) => handleDeleteTopic(topic.id, e)}
                              className="p-1 text-textMuted hover:text-[#E05353] transition-colors"
                              title="Delete Topic"
                            >
                              <IconTrash size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="New Topic"
      >
        <TopicForm
          onSubmit={handleCreateTopic}
          isLoading={formIsLoading}
        />
      </Drawer>
    </AppLayout>
  );
}
