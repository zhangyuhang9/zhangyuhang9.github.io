const uploadDemo = 'https://families-assumes-realm-mrs.trycloudflare.com/';
const tools = [
  { slug: 'apex', name: 'APEX', url: uploadDemo },
  { slug: 'neuralcm-qa', name: 'NeuralCM-QA', url: uploadDemo },
  { slug: 'rollmrc', name: 'RollMRC', url: uploadDemo }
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

if (current) {
  const frame = document.createElement('iframe');
  frame.title = current.name + ' demo';
  frame.src = current.url;
  frame.referrerPolicy = 'no-referrer';
  frame.sandbox = 'allow-scripts allow-same-origin allow-forms allow-downloads';
  const external = link('Open in new tab ↗', current.url);
  external.target = '_blank';
  external.rel = 'noopener noreferrer';
  content.querySelector('h1').append(external);
  content.append(frame);
} else {
  markCurrent(menu.querySelector('.menu-category a'));
  const note = document.createElement('p');
  note.textContent = 'All three tools currently use the same GDS upload demo. Choose a tool to test file transfer and SHA-256 verification.';
  content.append(note, list);
}
