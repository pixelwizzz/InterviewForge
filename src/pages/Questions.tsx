import { useState, useEffect, useMemo } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { useQuestions, type QuestionWithTopic } from '../hooks/useQuestions';
import Drawer from '../components/Drawer';
import QuestionForm from '../components/QuestionForm';
import { IconTrash, IconEdit, IconBook, IconCalendar } from '@tabler/icons-react';
import { getInsforgeClient } from '../lib/insforge';

export default function Questions() {
  const {
    questions,
    isLoading,
    createQuestion,
    updateQuestion,
    deleteQuestion,
  } = useQuestions();

  // States
  const [topics, setTopics] = useState<Array<{ id: string; title: string }>>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [topicFilter, setTopicFilter] = useState('');

  // Drawer States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionWithTopic | null>(null);
  const [formIsLoading, setFormIsLoading] = useState(false);

  // Fetch topics for dropdown linking
  useEffect(() => {
    void (async () => {
      try {
        const insforge = getInsforgeClient();
        const { data, error } = await insforge.database
          .from('topics')
          .select('id, title')
          .order('title', { ascending: true });

        if (error) throw error;
        setTopics(data || []);
      } catch (err) {
        console.error('Error fetching topics list:', err);
      }
    })();
  }, []);

  // Compute stat strip
  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const thisMonthPrefix = todayStr.substring(0, 7); // e.g. "2026-05"

    const total = questions.length;
    const thisMonth = questions.filter((q) => q.solved_date && q.solved_date.startsWith(thisMonthPrefix)).length;
    const today = questions.filter((q) => q.solved_date === todayStr).length;

    return { total, thisMonth, today };
  }, [questions]);

  // Unique sources for filter dropdown
  const uniqueSources = useMemo(() => {
    const set = new Set<string>();
    questions.forEach((q) => {
      if (q.source) set.add(q.source.trim());
    });
    return Array.from(set).sort();
  }, [questions]);

  // Filtered list
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchesSearch = q.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (q.notes && q.notes.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesDiff = !difficultyFilter || q.difficulty === difficultyFilter;
      const matchesSource = !sourceFilter || q.source === sourceFilter;
      const matchesTopic = !topicFilter || q.topic_id === topicFilter;

      return matchesSearch && matchesDiff && matchesSource && matchesTopic;
    });
  }, [questions, searchQuery, difficultyFilter, sourceFilter, topicFilter]);

  const handleOpenCreate = () => {
    setEditingQuestion(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (q: QuestionWithTopic, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingQuestion(q);
    setIsDrawerOpen(true);
  };

  const handleFormSubmit = async (data: {
    title: string;
    difficulty: 'easy' | 'medium' | 'hard';
    source: string | null;
    topicId: string | null;
    notes: string | null;
    solvedDate: string;
  }) => {
    setFormIsLoading(true);
    try {
      if (editingQuestion) {
        const res = await updateQuestion(editingQuestion.id, {
          title: data.title,
          difficulty: data.difficulty,
          source: data.source,
          topic_id: data.topicId,
          notes: data.notes,
          solved_date: data.solvedDate,
        });
        if (res.success) setIsDrawerOpen(false);
      } else {
        const res = await createQuestion(
          data.title,
          data.difficulty,
          data.source,
          data.topicId,
          data.notes,
          data.solvedDate
        );
        if (res.success) setIsDrawerOpen(false);
      }
    } finally {
      setFormIsLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this solved question entry?')) {
      await deleteQuestion(id);
    }
  };

  const getDifficultyStyles = (diff: string) => {
    switch (diff) {
      case 'easy':
        return 'text-[#00C4A1] bg-[#00C4A1]/5 border-[#00C4A1]/20';
      case 'medium':
        return 'text-[#F5A623] bg-[#F5A623]/5 border-[#F5A623]/20';
      case 'hard':
        return 'text-[#E05353] bg-[#E05353]/5 border-[#E05353]/20';
      default:
        return 'text-textMuted bg-gray-500/5 border-gray-500/20';
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col select-text">
        {/* Editorial Page Header & Stats Strip */}
        <div className="mb-8 border-b border-[#ECEAE6] pb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
          <div>
            <h1 className="font-serif text-3xl text-textPrimary leading-none">
              Question Tracker
            </h1>
            
            {/* Stat counter tags */}
            <div className="flex flex-wrap gap-4 mt-4 font-mono text-2xs uppercase tracking-wider text-textMuted select-none">
              <div className="flex items-center gap-1.5 bg-white border border-[#ECEAE6] px-3 py-1 rounded-[2px] shadow-sm">
                <span>Total Solved:</span>
                <span className="text-accent font-bold font-mono">{stats.total}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white border border-[#ECEAE6] px-3 py-1 rounded-[2px] shadow-sm">
                <span>This Month:</span>
                <span className="text-accent font-bold font-mono">{stats.thisMonth}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white border border-[#ECEAE6] px-3 py-1 rounded-[2px] shadow-sm">
                <span>Today:</span>
                <span className="text-accent font-bold font-mono">{stats.today}</span>
              </div>
            </div>
          </div>
          
          <button
            onClick={handleOpenCreate}
            className="h-10 px-5 border border-accent text-accent bg-transparent hover:bg-accent hover:text-bgDark transition-colors font-sans text-xs tracking-wider uppercase font-semibold rounded-[2px] select-none"
          >
            + Log Question
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="mb-6 flex flex-col lg:flex-row gap-4 items-center justify-between bg-white border border-[#ECEAE6] p-4 rounded-[2px] select-text shadow-sm">
          {/* Search */}
          <div className="w-full lg:w-1/4">
            <input
              type="text"
              placeholder="Search by title or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full bg-transparent border-b border-[#ECEAE6] focus:border-accent text-sm font-sans text-textPrimary placeholder-textMuted outline-none transition-colors px-1"
            />
          </div>

          {/* Select Dropdowns */}
          <div className="w-full lg:w-auto flex flex-wrap gap-3 items-center select-none">
            {/* Topic Filter */}
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="h-10 max-w-[200px] px-3 bg-transparent border border-[#ECEAE6] hover:border-textMuted text-xs font-sans rounded-[2px] outline-none cursor-pointer"
            >
              <option value="">All Topics</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>

            {/* Platform Source Filter */}
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="h-10 px-3 bg-transparent border border-[#ECEAE6] hover:border-textMuted text-xs font-sans rounded-[2px] outline-none cursor-pointer"
            >
              <option value="">All Platforms</option>
              {uniqueSources.map((src) => (
                <option key={src} value={src}>
                  {src}
                </option>
              ))}
            </select>

            {/* Difficulty Filter */}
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

        {/* Loading / List Content */}
        {isLoading ? (
          <div className="space-y-3 select-none">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-white border border-[#ECEAE6] rounded-[2px] animate-pulse flex items-center justify-between px-6">
                <div className="h-4 w-1/3 bg-gray-200 rounded" />
                <div className="h-4 w-1/6 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : filteredQuestions.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-8 select-none">
            <p className="text-textMuted italic font-serif text-lg">
              No questions logged. Start with whatever you solved today.
            </p>
            <button
              onClick={handleOpenCreate}
              className="mt-6 text-xs text-accent underline tracking-wider uppercase font-semibold hover:text-[#00A385] transition-colors"
            >
              Log your first solved question &rarr;
            </button>
          </div>
        ) : (
          /* High-Fidelity Questions Log Table */
          <div className="bg-white border border-[#ECEAE6] rounded-[2px] overflow-hidden shadow-sm select-text">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F7F4] border-b border-[#ECEAE6] select-none">
                    <th className="p-4 pl-6 font-sans text-2xs font-bold tracking-wider uppercase text-textMuted">
                      Question Title
                    </th>
                    <th className="p-4 font-sans text-2xs font-bold tracking-wider uppercase text-textMuted w-40">
                      Linked Topic
                    </th>
                    <th className="p-4 font-sans text-2xs font-bold tracking-wider uppercase text-textMuted w-32">
                      Difficulty
                    </th>
                    <th className="p-4 font-sans text-2xs font-bold tracking-wider uppercase text-textMuted w-32">
                      Source
                    </th>
                    <th className="p-4 font-sans text-2xs font-bold tracking-wider uppercase text-textMuted w-36">
                      Solved Date
                    </th>
                    <th className="p-4 pr-6 w-24 text-right" />
                  </tr>
                </thead>
                <tbody>
                  {filteredQuestions.map((q, index) => {
                    const diffStyle = getDifficultyStyles(q.difficulty);

                    return (
                      <tr
                        key={q.id}
                        onClick={() => {
                          setEditingQuestion(q);
                          setIsDrawerOpen(true);
                        }}
                        className={`group cursor-pointer transition-colors duration-150 ${
                          index % 2 === 0 ? 'bg-white' : 'bg-[#FDFDFD]'
                        } border-b border-[#ECEAE6]/70 hover:bg-[#F5F4F0]/40`}
                      >
                        {/* Title & Notes snippet */}
                        <td className="p-4 pl-6 font-sans text-sm">
                          <div className="font-semibold text-textPrimary group-hover:text-accent transition-colors">
                            {q.title}
                          </div>
                          {q.notes && (
                            <div className="text-2xs font-sans text-textMuted mt-1 max-w-[280px] truncate italic select-none">
                              "{q.notes}"
                            </div>
                          )}
                        </td>

                        {/* Linked Topic */}
                        <td className="p-4 text-xs font-sans">
                          {q.topic_title ? (
                            <div className="flex items-center gap-1.5 text-textPrimary">
                              <IconBook size={13} className="text-textMuted shrink-0" />
                              <span className="truncate max-w-[140px]">{q.topic_title}</span>
                            </div>
                          ) : (
                            <span className="text-textMuted italic text-2xs">General</span>
                          )}
                        </td>

                        {/* Difficulty */}
                        <td className="p-4">
                          <span className={`inline-block px-2 py-0.5 border text-[10px] uppercase font-sans tracking-wider font-bold rounded-[2px] ${diffStyle}`}>
                            {q.difficulty}
                          </span>
                        </td>

                        {/* Source */}
                        <td className="p-4 font-mono text-2xs text-textMuted uppercase">
                          {q.source || '-'}
                        </td>

                        {/* Solved Date */}
                        <td className="p-4 text-xs font-mono text-textMuted">
                          <div className="flex items-center gap-1.5">
                            <IconCalendar size={13} />
                            <span>{q.solved_date}</span>
                          </div>
                        </td>

                        {/* Action Triggers */}
                        <td className="p-4 pr-6 text-right select-none" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                            <button
                              onClick={(e) => handleOpenEdit(q, e)}
                              className="p-1 text-textMuted hover:text-accent transition-colors"
                              title="Edit Question"
                            >
                              <IconEdit size={14} />
                            </button>
                            <button
                              onClick={(e) => handleDelete(q.id, e)}
                              className="p-1 text-textMuted hover:text-[#E05353] transition-colors"
                              title="Delete Question"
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
        title={editingQuestion ? 'Edit Question Entry' : 'Log Solved Question'}
      >
        <QuestionForm
          topics={topics}
          initialTitle={editingQuestion?.title}
          initialDifficulty={editingQuestion?.difficulty}
          initialSource={editingQuestion?.source || undefined}
          initialTopicId={editingQuestion?.topic_id || undefined}
          initialNotes={editingQuestion?.notes || undefined}
          initialSolvedDate={editingQuestion?.solved_date || undefined}
          onSubmit={handleFormSubmit}
          submitLabel={editingQuestion ? 'Save Entry' : 'Log Question'}
          isLoading={formIsLoading}
        />
      </Drawer>
    </AppLayout>
  );
}
