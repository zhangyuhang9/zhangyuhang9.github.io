const tools = [
  { slug: 'apex', name: 'APEX' },
  { slug: 'neuralcm-qa', name: 'NeuralCM-QA' },
  { slug: 'rollmrc', name: 'RollMRC' }
];

const menu = document.querySelector('#layout-menu');
const content = document.querySelector('#layout-content');
const current = tools.find(tool => tool.slug === content.dataset.tool);

function link(label, href) {
  const anchor = document.createElement('a');
  anchor.textContent = label;
  anchor.href = href;
  return anchor;
}

function markCurrent(anchor) {
  anchor.className = 'current';
  anchor.setAttribute('aria-current', 'page');
}

async function loadHomeMenu() {
  const response = await fetch('/index.html');
  if (!response.ok) throw Error('Homepage unavailable');
  const home = new DOMParser().parseFromString(await response.text(), 'text/html');
  const navigation = home.querySelector('#layout-menu');
  for (const anchor of navigation.querySelectorAll('a')) {
    anchor.href = new URL(anchor.getAttribute('href'), response.url);
    anchor.classList.remove('current');
  }
  document.querySelector('#home-menu').replaceChildren(...navigation.children);
}

loadHomeMenu().catch(console.warn);

const list = document.createElement('ul');
for (const tool of tools) {
  const entry = document.createElement('div');
  entry.className = 'menu-item';
  const anchor = link(tool.name, '/demo/' + tool.slug + '/');
  if (tool === current) markCurrent(anchor);
  entry.append(anchor);
  menu.append(entry);

  const item = document.createElement('li');
  item.append(link(tool.name, anchor.href));
  list.append(item);
}

async function showTool(tool) {
  const response = await fetch('/demo/apps.json', { cache: 'no-store' });
  if (!response.ok) throw Error('Unable to load app directory');
  const urls = await response.json();
  const url = urls[tool.slug];
  if (typeof url !== 'string' || !/^https:\/\/[a-z0-9-]+\.trycloudflare\.com\//.test(url)) {
    throw Error('Tool offline');
  }
  const path = new URL(url).pathname;
  if (path !== '/' && path !== '/' + tool.slug + '/') throw Error('Invalid tool path');
  const frame = document.createElement('iframe');
  frame.title = tool.name + ' demo';
  frame.src = url;
  frame.referrerPolicy = 'no-referrer';
  frame.sandbox = 'allow-scripts allow-same-origin allow-forms allow-downloads';
  content.append(frame);
}

if (current) {
  showTool(current).catch(() => {
    const notice = document.createElement('p');
    notice.textContent = current.name + ' is temporarily unavailable. ';
    const retry = document.createElement('button');
    retry.textContent = 'Retry';
    retry.onclick = () => location.reload();
    notice.append(retry);
    content.append(notice);
  });
} else {
  markCurrent(menu.querySelector('.menu-category a'));
  const note = document.createElement('p');
  note.textContent = 'Try a file fingerprint, a compact-model glossary or a simulated rule check. Each demo includes a sample.';
  content.append(note, list);
}
