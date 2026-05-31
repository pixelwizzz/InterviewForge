import { createClient } from '@insforge/sdk';

let browserClient: ReturnType<typeof createClient> | null = null;

export function getInsforgeConfig() {
  const baseUrl = import.meta.env.VITE_INSFORGE_BASE_URL?.trim();
  const anonKey = import.meta.env.VITE_INSFORGE_ANON_KEY?.trim();

  return {
    baseUrl: baseUrl ?? '',
    anonKey: anonKey ?? '',
    isConfigured: Boolean(baseUrl),
  };
}

export function createInsforgeClient() {
  const { baseUrl, anonKey } = getInsforgeConfig();

  if (!baseUrl || !anonKey) {
    throw new Error(
      'Missing InsForge configuration. Set VITE_INSFORGE_BASE_URL and VITE_INSFORGE_ANON_KEY.',
    );
  }

  return createClient({ baseUrl, anonKey });
}

// ----------------------------------------------------
// 🌟 GUEST WORKSPACE SIMULATION ENGINE (CLIENT-SIDE)
// ----------------------------------------------------

function getInitialDb() {
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const daysAgo3 = new Date(Date.now() - 259200000).toISOString().split('T')[0];
  const daysAgo5 = new Date(Date.now() - 432000000).toISOString().split('T')[0];
  const daysAgo6 = new Date(Date.now() - 518400000).toISOString().split('T')[0];
  const daysAgo7 = new Date(Date.now() - 604800000).toISOString().split('T')[0];

  return {
    categories: [
      { id: 'alg-cat-id', name: 'Algorithms', icon: '🧠', user_id: 'guest-user-id' },
      { id: 'sys-cat-id', name: 'System Design', icon: '🌐', user_id: 'guest-user-id' },
      { id: 'db-cat-id', name: 'Backend Engineering', icon: '💾', user_id: 'guest-user-id' },
      { id: 'fe-cat-id', name: 'Frontend Architecture', icon: '🎨', user_id: 'guest-user-id' },
      { id: 'ops-cat-id', name: 'DevOps & Cloud', icon: '☁️', user_id: 'guest-user-id' }
    ],
    topics: [
      // Algorithms
      { id: 'two-sum-id', category_id: 'alg-cat-id', title: 'Two Sum', difficulty: 'easy', status: 'mastered', notes: '# Two Sum Notes\n\n- Time complexity: O(N)\n- Space complexity: O(N) using a Hash Map.\n\n### Code Sample\n```js\nfunction twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) return [map.get(diff), i];\n    map.set(nums[i], i);\n  }\n}\n```', next_revision_date: daysAgo7, user_id: 'guest-user-id', created_at: new Date(Date.now() - 604800000).toISOString(), updated_at: new Date(Date.now() - 604800000).toISOString() },
      { id: 'lru-cache-id', category_id: 'alg-cat-id', title: 'LRU Cache', difficulty: 'medium', status: 'practicing', notes: '# LRU Cache\n\n- Uses a Doubly Linked List and a Hash Map.\n- All operations take O(1) time.\n- Keep track of head and tail to easily add/remove.', next_revision_date: todayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 259200000).toISOString(), updated_at: new Date(Date.now() - 259200000).toISOString() },
      { id: 'merge-intervals-id', category_id: 'alg-cat-id', title: 'Merge Intervals', difficulty: 'medium', status: 'learning', notes: '# Merge Intervals\n\n- Sort intervals by start time.\n- Iterate through and compare start with previous end.\n- Push merged array.', next_revision_date: yesterdayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },
      { id: 'tree-max-path-id', category_id: 'alg-cat-id', title: 'Binary Tree Max Path Sum', difficulty: 'hard', status: 'learning', notes: '# Binary Tree Max Path Sum\n\n- Compute max branch sum recursively.\n- Global maximum variable tracks the composite curved path sums.', next_revision_date: todayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },

      // System Design
      { id: 'rate-limiter-id', category_id: 'sys-cat-id', title: 'Design Rate Limiter', difficulty: 'medium', status: 'practicing', notes: '# Rate Limiter Design\n\n- Token Bucket Algorithm: highly popular, simple.\n- Leaking Bucket: stable rate outflow.\n- Sliding Window Log: memory intensive.\n- Sliding Window Counter: hybrid.', next_revision_date: todayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 259200000).toISOString(), updated_at: new Date(Date.now() - 259200000).toISOString() },
      { id: 'tinyurl-id', category_id: 'sys-cat-id', title: 'Design TinyURL', difficulty: 'easy', status: 'mastered', notes: '# TinyURL Hash Strategy\n\n- Base 62 encoding on unique IDs.\n- MD5 hashing with collision detection base.', next_revision_date: daysAgo6, user_id: 'guest-user-id', created_at: new Date(Date.now() - 518400000).toISOString(), updated_at: new Date(Date.now() - 518400000).toISOString() },
      { id: 'youtube-id', category_id: 'sys-cat-id', title: 'Design YouTube', difficulty: 'hard', status: 'learning', notes: '# YouTube Video Streaming\n\n- CDN chunk cache.\n- File Transcoding server workflows.\n- Direct Upload to Blob storage.', next_revision_date: yesterdayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },

      // Backend Engineering
      { id: 'db-indexing-id', category_id: 'db-cat-id', title: 'Database Indexing Deep Dive', difficulty: 'medium', status: 'practicing', notes: '# B-Trees and Hash Indexes\n\n- B-Trees support range searches, sorting.\n- Hash indexes only support equality lookup.\n- Clustered vs Non-clustered index scanning.', next_revision_date: todayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 172800000).toISOString(), updated_at: new Date(Date.now() - 172800000).toISOString() },
      { id: 'redis-cache-id', category_id: 'db-cat-id', title: 'Redis Caching Strategies', difficulty: 'medium', status: 'mastered', notes: '# Redis Caching\n\n- Cache Aside: Application updates DB and deletes cache.\n- Read Through & Write Through: Caching provider delegates DB syncs.\n- Cache Penetration & Cache Stampede.', next_revision_date: daysAgo5, user_id: 'guest-user-id', created_at: new Date(Date.now() - 432000000).toISOString(), updated_at: new Date(Date.now() - 432000000).toISOString() },

      // Frontend Architecture
      { id: 'react-rendering-id', category_id: 'fe-cat-id', title: 'React 19 Concurrent Rendering', difficulty: 'hard', status: 'learning', notes: '# React 19 Updates\n\n- Server Actions & useTransition hooks.\n- Hydration mismatch audits.\n- Automatic batching updates.', next_revision_date: todayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },
      { id: 'web-perf-id', category_id: 'fe-cat-id', title: 'Web Performance Optimizations', difficulty: 'medium', status: 'practicing', notes: '# Core Web Vitals Optimization\n\n- Largest Contentful Paint (LCP) updates.\n- Cumulative Layout Shift (CLS) reduction.\n- Interaction to Next Paint (INP) fixes.', next_revision_date: todayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 604800000).toISOString(), updated_at: new Date(Date.now() - 604800000).toISOString() },

      // DevOps & Cloud
      { id: 'docker-id', category_id: 'ops-cat-id', title: 'Docker Containers vs VMs', difficulty: 'easy', status: 'mastered', notes: '# Containers vs VMs\n\n- Containers share host OS kernel: lightweight.\n- VMs emulate virtual hardware: high isolation overhead.', next_revision_date: todayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() }
    ],
    questions: [
      { id: 'q-1', topic_id: 'two-sum-id', title: 'LeetCode 1: Two Sum', difficulty: 'easy', source: 'LeetCode', notes: 'Perfect fast hashmap lookup.', solved_date: daysAgo5, user_id: 'guest-user-id', created_at: new Date(Date.now() - 432000000).toISOString() },
      { id: 'q-2', topic_id: 'lru-cache-id', title: 'LeetCode 146: LRU Cache', difficulty: 'medium', source: 'LeetCode', notes: 'Implemented DLL nodes and Map.', solved_date: daysAgo3, user_id: 'guest-user-id', created_at: new Date(Date.now() - 259200000).toISOString() },
      { id: 'q-3', topic_id: 'merge-intervals-id', title: 'LeetCode 56: Merge Intervals', difficulty: 'medium', source: 'LeetCode', notes: 'Simple start-end array comparisons.', solved_date: yesterdayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString() },
      { id: 'q-4', topic_id: 'tree-max-path-id', title: 'LeetCode 124: Binary Tree Max Path Sum', difficulty: 'hard', source: 'LeetCode', notes: 'Recursion passing node max path value.', solved_date: todayStr, user_id: 'guest-user-id', created_at: new Date().toISOString() },
      { id: 'q-5', topic_id: 'tinyurl-id', title: 'SystemDesign: TinyURL Hash Strategy', difficulty: 'easy', source: 'HackerRank', notes: 'Used base-62 encoder checks.', solved_date: daysAgo6, user_id: 'guest-user-id', created_at: new Date(Date.now() - 518400000).toISOString() },
      { id: 'q-6', topic_id: 'rate-limiter-id', title: 'LeetCode 42: Trapping Rain Water', difficulty: 'hard', source: 'LeetCode', notes: 'Classic two-pointer boundary strategy.', solved_date: todayStr, user_id: 'guest-user-id', created_at: new Date().toISOString() }
    ],
    revisions: [
      { id: 'rev-1', topic_id: 'lru-cache-id', due_date: todayStr, completed_at: null, user_id: 'guest-user-id', created_at: new Date(Date.now() - 259200000).toISOString() },
      { id: 'rev-2', topic_id: 'rate-limiter-id', due_date: todayStr, completed_at: null, user_id: 'guest-user-id', created_at: new Date(Date.now() - 259200000).toISOString() },
      { id: 'rev-3', topic_id: 'db-indexing-id', due_date: todayStr, completed_at: null, user_id: 'guest-user-id', created_at: new Date(Date.now() - 172800000).toISOString() },
      { id: 'rev-4', topic_id: 'web-perf-id', due_date: todayStr, completed_at: null, user_id: 'guest-user-id', created_at: new Date(Date.now() - 604800000).toISOString() },
      { id: 'rev-5', topic_id: 'merge-intervals-id', due_date: yesterdayStr, completed_at: null, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString() },
      { id: 'rev-6', topic_id: 'youtube-id', due_date: yesterdayStr, completed_at: null, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString() }
    ],
    mock_interviews: [
      { id: 'mock-1', company: 'Google', interview_date: yesterdayStr, interview_type: 'dsa', rating: 4, mistakes: 'Took too long to optimize space complexity from O(N) to O(1).', learnings: 'Always state the brute force first and look for array pointers to save space.', user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString() },
      { id: 'mock-2', company: 'Meta', interview_date: daysAgo3, interview_type: 'system_design', rating: 5, mistakes: 'Minor timing slip when discussing logging aggregates.', learnings: 'Start high level then dive deep on key constraints immediately.', user_id: 'guest-user-id', created_at: new Date(Date.now() - 259200000).toISOString() },
      { id: 'mock-3', company: 'Netflix', interview_date: daysAgo5, interview_type: 'backend', rating: 3, mistakes: 'Muddled up write path consistency levels in Cassandra.', learnings: 'Study consistency levels, replication factors, and quorum indexes.', user_id: 'guest-user-id', created_at: new Date(Date.now() - 432000000).toISOString() },
      { id: 'mock-4', company: 'Stripe', interview_date: daysAgo7, interview_type: 'system_design', rating: 4, mistakes: 'Forgot to discuss Idempotency Keys at first when describing transaction API retry limits.', learnings: 'Stripe interviews prioritize bulletproof idempotent key designs and transactional consistency feeds.', user_id: 'guest-user-id', created_at: new Date(Date.now() - 604800000).toISOString() }
    ],
    activity_log: [
      { id: 'log-1', action: 'added_topic', entity_type: 'topic', entity_id: 'two-sum-id', metadata: { title: 'Two Sum' }, created_at: new Date(Date.now() - 604800000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-2', action: 'logged_interview', entity_type: 'interview', entity_id: 'mock-4', metadata: { company: 'Stripe' }, created_at: new Date(Date.now() - 604800000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-3', action: 'solved_question', entity_type: 'question', entity_id: 'q-5', metadata: { title: 'SystemDesign: TinyURL Hash Strategy' }, created_at: new Date(Date.now() - 518400000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-4', action: 'solved_question', entity_type: 'question', entity_id: 'q-1', metadata: { title: 'LeetCode 1: Two Sum' }, created_at: new Date(Date.now() - 432000000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-5', action: 'logged_interview', entity_type: 'interview', entity_id: 'mock-3', metadata: { company: 'Netflix' }, created_at: new Date(Date.now() - 432000000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-6', action: 'solved_question', entity_type: 'question', entity_id: 'q-2', metadata: { title: 'LeetCode 146: LRU Cache' }, created_at: new Date(Date.now() - 259200000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-7', action: 'logged_interview', entity_type: 'interview', entity_id: 'mock-2', metadata: { company: 'Meta' }, created_at: new Date(Date.now() - 259200000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-8', action: 'solved_question', entity_type: 'question', entity_id: 'q-3', metadata: { title: 'LeetCode 56: Merge Intervals' }, created_at: new Date(Date.now() - 86400000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-9', action: 'logged_interview', entity_type: 'interview', entity_id: 'mock-1', metadata: { company: 'Google' }, created_at: new Date(Date.now() - 86400000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-10', action: 'solved_question', entity_type: 'question', entity_id: 'q-6', metadata: { title: 'LeetCode 42: Trapping Rain Water' }, created_at: new Date().toISOString(), user_id: 'guest-user-id' },
      { id: 'log-11', action: 'solved_question', entity_type: 'question', entity_id: 'q-4', metadata: { title: 'LeetCode 124: Binary Tree Max Path Sum' }, created_at: new Date().toISOString(), user_id: 'guest-user-id' }
    ]
  };
}

export function getGuestDb(): any {
  if (typeof window === 'undefined') return getInitialDb();
  const data = window.sessionStorage.getItem('insforge_guest_db');
  if (!data) {
    const seeded = getInitialDb();
    window.sessionStorage.setItem('insforge_guest_db', JSON.stringify(seeded));
    return seeded;
  }
  return JSON.parse(data);
}

export function saveGuestDb(db: any) {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem('insforge_guest_db', JSON.stringify(db));
}

export function initializeGuestDb() {
  if (typeof window === 'undefined') return;
  const seeded = getInitialDb();
  window.sessionStorage.setItem('insforge_guest_db', JSON.stringify(seeded));
}

class MockBuilder {
  table: string;
  filters: Array<{ col: string; val: any; op?: string }> = [];
  orderCol: string | null = null;
  orderAsc = true;
  isSingle = false;
  isMaybeSingle = false;
  limitVal: number | null = null;

  constructor(table: string) {
    this.table = table;
  }

  from(table: string) {
    this.table = table;
    return this;
  }

  select(_cols?: string) {
    return this;
  }

  eq(col: string, val: any) {
    this.filters.push({ col, val, op: 'eq' });
    return this;
  }

  not(col: string, op: string, val: any) {
    this.filters.push({ col, val, op: `not_${op}` });
    return this;
  }

  is(col: string, val: any) {
    this.filters.push({ col, val, op: 'is' });
    return this;
  }

  order(col: string, options?: { ascending: boolean }) {
    this.orderCol = col;
    this.orderAsc = options?.ascending ?? true;
    return this;
  }

  maybeSingle() {
    this.isMaybeSingle = true;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  limit(val: number) {
    this.limitVal = val;
    return this;
  }

  async then(onfulfilled?: (value: any) => any) {
    try {
      const data = await this.execute();
      const res = { data, error: null };
      return onfulfilled ? onfulfilled(res) : res;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Database error';
      const res = { data: null, error: { message: msg } };
      return onfulfilled ? onfulfilled(res) : res;
    }
  }

  private async execute() {
    const db = getGuestDb();
    let list = db[this.table] || [];

    // Apply filters
    for (const f of this.filters) {
      if (f.col === 'user_id') continue; // sandboxed, ignore user check

      list = list.filter((item: any) => {
        const itemVal = item[f.col];

        if (f.op === 'is') {
          if (f.val === null) return itemVal === null;
          return itemVal === f.val;
        }

        if (f.op === 'not_is') {
          if (f.val === null) return itemVal !== null;
          return itemVal !== f.val;
        }

        return String(itemVal) === String(f.val);
      });
    }

    // Apply ordering
    if (this.orderCol) {
      const col = this.orderCol;
      list = [...list].sort((a: any, b: any) => {
        const valA = a[col];
        const valB = b[col];
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;
        if (valA < valB) return this.orderAsc ? -1 : 1;
        if (valA > valB) return this.orderAsc ? 1 : -1;
        return 0;
      });
    }

    // Apply limit
    if (this.limitVal !== null) {
      list = list.slice(0, this.limitVal);
    }

    // 🔗 Relational Nesting Maps
    if (this.table === 'topics') {
      list = list.map((topic: any) => {
        const cat = db.categories?.find((c: any) => c.id === topic.category_id);
        return {
          ...topic,
          categories: cat ? { name: cat.name } : null
        };
      });
    }

    if (this.table === 'categories') {
      list = list.map((cat: any) => {
        const topics = db.topics?.filter((t: any) => t.category_id === cat.id) || [];
        return {
          ...cat,
          topics: topics.map((t: any) => ({ id: t.id, status: t.status }))
        };
      });
    }

    if (this.table === 'revisions') {
      list = list.map((rev: any) => {
        const topic = db.topics?.find((t: any) => t.id === rev.topic_id);
        const cat = topic ? db.categories?.find((c: any) => c.id === topic.category_id) : null;
        return {
          ...rev,
          topics: topic ? {
            id: topic.id,
            title: topic.title,
            difficulty: topic.difficulty,
            categories: cat ? {
              name: cat.name,
              emoji: cat.icon
            } : null
          } : null
        };
      });
    }

    if (this.isSingle || this.isMaybeSingle) {
      return list[0] || null;
    }

    return list;
  }

  // Insert method
  async insert(rows: any[]) {
    try {
      const db = getGuestDb();
      const list = db[this.table] || [];
      const newRows = rows.map(r => ({
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...r
      }));
      db[this.table] = [...list, ...newRows];
      saveGuestDb(db);
      return { data: newRows, error: null };
    } catch (err) {
      return { data: null, error: { message: err instanceof Error ? err.message : 'Insert failed' } };
    }
  }

  // Update method
  async update(updates: any) {
    try {
      const db = getGuestDb();
      const list = db[this.table] || [];
      const updatedList = list.map((item: any) => {
        let matches = true;
        for (const f of this.filters) {
          if (f.col === 'user_id') continue;
          if (String(item[f.col]) !== String(f.val)) {
            matches = false;
            break;
          }
        }
        if (matches) {
          return {
            ...item,
            ...updates,
            updated_at: new Date().toISOString()
          };
        }
        return item;
      });
      db[this.table] = updatedList;
      saveGuestDb(db);
      return { data: updatedList, error: null };
    } catch (err) {
      return { data: null, error: { message: err instanceof Error ? err.message : 'Update failed' } };
    }
  }

  // Delete method
  async delete() {
    try {
      const db = getGuestDb();
      const list = db[this.table] || [];
      const filteredList = list.filter((item: any) => {
        let matches = true;
        for (const f of this.filters) {
          if (f.col === 'user_id') continue;
          if (String(item[f.col]) !== String(f.val)) {
            matches = false;
            break;
          }
        }
        return !matches;
      });
      db[this.table] = filteredList;
      saveGuestDb(db);
      return { data: null, error: null };
    } catch (err) {
      return { data: null, error: { message: err instanceof Error ? err.message : 'Delete failed' } };
    }
  }
}

export function getInsforgeClient(): ReturnType<typeof createClient> {
  const isGuest = typeof window !== 'undefined' && window.sessionStorage.getItem('insforge_is_guest') === 'true';

  if (isGuest) {
    return {
      auth: {
        getCurrentUser: async () => ({
          data: {
            user: {
              id: 'guest-user-id',
              email: 'guest@interviewforge.app',
              profile: { name: 'Guest Engineer' }
            }
          },
          error: null
        }),
        signOut: async () => {
          if (typeof window !== 'undefined') {
            window.sessionStorage.removeItem('insforge_is_guest');
            window.sessionStorage.removeItem('insforge_guest_db');
          }
          return { error: null };
        }
      },
      database: {
        from: (table: string) => {
          return new MockBuilder(table);
        }
      }
    } as any;
  }

  if (!browserClient) {
    browserClient = createInsforgeClient();
  }

  return browserClient;
}
