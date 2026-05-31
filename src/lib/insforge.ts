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

  return {
    categories: [
      { id: 'alg-cat-id', name: 'Algorithms', icon: '🧠', user_id: 'guest-user-id' },
      { id: 'sys-cat-id', name: 'System Design', icon: '🌐', user_id: 'guest-user-id' }
    ],
    topics: [
      { id: 'two-sum-id', category_id: 'alg-cat-id', title: 'Two Sum', difficulty: 'easy', status: 'practicing', notes: '# Two Sum Notes\n\n- Time complexity: O(N)\n- Space complexity: O(N) using a Hash Map.', next_revision_date: yesterdayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 172800000).toISOString(), updated_at: new Date(Date.now() - 172800000).toISOString() },
      { id: 'lru-cache-id', category_id: 'alg-cat-id', title: 'LRU Cache', difficulty: 'medium', status: 'practicing', notes: '# LRU Cache\n\n- Uses a Doubly Linked List and a Hash Map.\n- All operations take O(1) time.', next_revision_date: todayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },
      { id: 'rate-limiter-id', category_id: 'sys-cat-id', title: 'Design Rate Limiter', difficulty: 'medium', status: 'learning', notes: '# Rate Limiter Design\n\n- Token Bucket Algorithm\n- Leaking Bucket Algorithm\n- Sliding Window Counter', next_revision_date: todayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() }
    ],
    questions: [
      { id: 'q-two-sum-id', topic_id: 'two-sum-id', title: 'Two Sum Solver', difficulty: 'easy', source: 'LeetCode', notes: 'Solved using hashmap tracker.', solved_date: yesterdayStr, user_id: 'guest-user-id', created_at: new Date(Date.now() - 172800000).toISOString() }
    ],
    revisions: [
      { id: 'rev-lru-id', topic_id: 'lru-cache-id', due_date: todayStr, completed_at: null, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString() },
      { id: 'rev-rate-id', topic_id: 'rate-limiter-id', due_date: todayStr, completed_at: null, user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString() }
    ],
    mock_interviews: [
      { id: 'mock-goog-id', company: 'Google', interview_date: yesterdayStr, interview_type: 'dsa', rating: 4, mistakes: 'Took too long to optimize space complexity from O(N) to O(1).', learnings: 'Always state the brute force first and look for array pointers to save space.', user_id: 'guest-user-id', created_at: new Date(Date.now() - 86400000).toISOString() }
    ],
    activity_log: [
      { id: 'log-1', action: 'added_topic', entity_type: 'topic', entity_id: 'two-sum-id', metadata: { title: 'Two Sum' }, created_at: new Date(Date.now() - 172800000).toISOString(), user_id: 'guest-user-id' },
      { id: 'log-2', action: 'solved_question', entity_type: 'question', entity_id: 'q-two-sum-id', metadata: { title: 'Two Sum Solver' }, created_at: new Date(Date.now() - 86400000).toISOString(), user_id: 'guest-user-id' }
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
