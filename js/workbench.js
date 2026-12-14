const trigger = document.querySelector('#search-trigger');
const dialog = document.querySelector('#search-dialog');
const input = document.querySelector('#search-input');
const status = document.querySelector('#search-status');
const results = document.querySelector('#search-results');
let index;

async function readIndex() {
  const response = await fetch('/search.xml');
  if (!response.ok) throw new Error(`Search index HTTP ${response.status}`);
  const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');
  if (xml.querySelector('parsererror')) throw new Error('Invalid search index');
  const template = document.createElement('template');
  return Array.from(xml.querySelectorAll('entry'), (entry) => {
    const title = entry.querySelector('title')?.textContent.trim() || '';
    const path = entry.querySelector('url')?.textContent.trim() || '';
    if (!title || !/^(?:\/\d{4}\/\d{2}\/\d{2}\/|\/posts\/[a-z0-9-]+\/)/.test(path)) return null;
    const labels = Array.from(entry.querySelectorAll('category, tag'), (node) => node.textContent).join(' ');
    template.innerHTML = entry.querySelector('content')?.textContent || '';
    template.content.querySelectorAll('script, style').forEach((node) => node.remove());
    const content = template.content.textContent.replace(/\s+/g, ' ').trim();
    return {
      title, path, content, date: /^\/\d{4}\//.test(path) ? path.slice(1, 11).replace(/\//g, '.') : '',
      name: title.toLowerCase(), labels: labels.toLowerCase(), body: content.toLowerCase(),
    };
  }).filter(Boolean);
}

function search(posts, terms) {
  const hits = [];
  for (const post of posts) {
    let score = 0;
    for (const term of terms) {
      if (post.name.includes(term)) score += 8;
      else if (post.labels.includes(term)) score += 4;
      else if (post.body.includes(term)) score += 1;
      else { score = 0; break; }
    }
    if (score) hits.push({ post, score });
  }
  return hits.sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date));
}

let searchRun = 0;
async function updateSearch() {
  const run = ++searchRun;
  results.replaceChildren();
  const query = input.value.trim().toLowerCase();
  if (!query) {
    status.textContent = '输入关键词开始搜索';
    return;
  }
  status.textContent = '正在搜索…';
  try {
    index ??= readIndex().catch((error) => {
      index = undefined;
      throw error;
    });
    const posts = await index;
    if (run !== searchRun) return;
    const terms = query.split(/\s+/);
    const hits = search(posts, terms);
    const shown = hits.slice(0, 24);
    status.textContent = hits.length > shown.length
      ? `找到 ${hits.length} 篇文章，显示前 ${shown.length} 篇`
      : `找到 ${hits.length} 篇文章`;
    for (const { post } of shown) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const title = document.createElement('strong');
      const detail = document.createElement('small');
      const position = post.body.indexOf(terms[0]);
      const start = Math.max(0, position - 19);
      const excerpt = post.content.slice(start, start + 74);
      link.href = post.path;
      title.textContent = post.title;
      detail.textContent = `${post.date}${post.date && excerpt ? ' · ' : ''}${excerpt ? `${start ? '…' : ''}${excerpt}${start + 74 < post.content.length ? '…' : ''}` : ''}`;
      link.append(title, detail);
      row.append(link);
      results.append(row);
    }
  } catch {
    if (run === searchRun) status.textContent = '搜索索引加载失败，请重试或浏览归档。';
  }
}

if (typeof dialog.showModal === 'function') {
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
  });
  input.addEventListener('input', updateSearch);
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.isComposing) return;
    event.preventDefault();
    if (!dialog.open) dialog.showModal();
    input.focus();
  });
}

// Loading the scene separately keeps navigation and search independent of WebGL.
if ('ResizeObserver' in window) {
  import('./workbench-scene.js').then(({ mountScene }) => mountScene()).catch((error) => {
    console.warn('3D scene unavailable:', error);
  });
}
