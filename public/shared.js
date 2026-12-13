export const TYPES = ['post', 'comment', 'quote', 'thread'];

const pad = (n) => String(n).padStart(2, '0');

export const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const dayKey = (d) => `${monthKey(d)}-${pad(d.getDate())}`;

export const monthLabel = (key) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1).toLocaleString('en', { month: 'short', year: 'numeric' });
};

export const dayLabel = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' });
};

export const fmtDate = (ts) => new Date(ts * 1000).toLocaleString('en', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
});

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

export async function loadArchive() {
  const res = await fetch('posts.json');
  if (!res.ok) throw new Error(`posts.json: HTTP ${res.status}`);
  const { account, posts } = await res.json();
  return {
    account,
    posts: posts.map((p) => {
      const date = new Date(p.ts * 1000);
      return { ...p, date, lower: p.text.toLowerCase(), month: monthKey(date), day: dayKey(date) };
    }),
  };
}
