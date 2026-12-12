const field = document.getElementById('search');
const reset = document.getElementById('clear');
const result = document.getElementById('result');
const entries = Array.from(document.querySelectorAll('[data-find]'));
const groups = Array.from(document.querySelectorAll('.group'));
const editions = Array.from(document.querySelectorAll('.edition'));
const volumeLinks = Array.from(document.querySelectorAll('.tools nav a'));
const contents = Array.from(document.querySelectorAll('.contents a'));
const normalize = value => value.normalize('NFKD').toLowerCase()
  .replace(/[\u0300-\u036f\u093c\u200c\u200d]/gu, '')
  .replace(/[०-९]/g, digit => String(digit.charCodeAt(0) - 0x966))
  .replace(/['’‘]/g, '').replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim()
  .replace(/^chapter /, 'अध्याय ').replace(/^(p|page|पन्ना|पेज) /, 'पृष्ठ ');

const rows = entries.map(item => {
  const volume = item.closest('.edition').querySelector('h2 span').textContent;
  const group = item.closest('.group').querySelector('h3');
  const chapter = item.querySelector('.location strong')?.textContent || '';
  const page = item.querySelector('.location span').textContent;
  const haystack = [volume, group.firstElementChild.textContent, group.lastChild.textContent,
    item.dataset.find, ...Array.from(item.querySelectorAll('p'), el => el.textContent)].join(' ');
  return { item, words:normalize(haystack), chapter:normalize(chapter), page:normalize(page) };
});

function match(row, query) {
  if (/^अध्याय [ivxlc]+$/.test(query)) return query === row.chapter;
  if (/^अध्याय \d+$/.test(query)) return (' ' + row.words + ' ').includes(' ' + query + ' ');
  if (/^\d{1,3}$/.test(query)) return 'पृष्ठ ' + query === row.page;
  if (/^पृष्ठ (\d+|[ivxlc]+)$/.test(query)) return query === row.page;
  return query.split(' ').every(word => row.words.includes(word));
}
function search(move) {
  const query = normalize(field.value);
  let total = 0;
  for (const row of rows) {
    row.item.hidden = Boolean(query) && !match(row, query);
    if (!row.item.hidden) total++;
  }
  for (const section of [...groups, ...editions]) section.hidden = !section.querySelector('[data-find]:not([hidden])');
  const matches = total === 1 ? 'एक स्रोत मिला' : total + ' स्रोत मिले';
  result.textContent = !query ? '' : total ? matches : 'कोई स्रोत नहीं मिला। लेखक का नाम या पन्ने का नंबर लिखकर देखें।';
  reset.hidden = !field.value;
  document.querySelector('.explanation').hidden = !!query;
  if (move) {
    const y = document.querySelector('.textblock').getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, Math.max(0,y - document.querySelector('.tools').offsetHeight));
  }
  indicate();
}
function showAll() {
  field.value = '';
  search(false);
}
function indicate() {
  const line = document.querySelector('.tools').offsetHeight + 64;
  let edition, current;
  for (const section of editions) {
    if (section.hidden) continue;
    if (!edition || section.getBoundingClientRect().top < line) edition = section;
  }
  for (const group of groups) {
    if (!group.hidden && group.closest('.edition') === edition && group.getBoundingClientRect().top < line) current = group;
  }
  for (const a of [...volumeLinks, ...contents]) {
    if (a.hash.slice(1) === edition?.id || a.hash.slice(1) === current?.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
for (const a of [...volumeLinks, ...contents]) a.addEventListener('click', showAll);
field.addEventListener('input', () => search(true));
reset.addEventListener('click', () => { field.value = ''; search(true); field.focus({preventScroll:true}); });
window.addEventListener('hashchange', () => {
  if (field.value) {
    showAll();
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
});
let scheduled = false;
window.addEventListener('scroll', () => {
  if (!scheduled) requestAnimationFrame(() => { indicate(); scheduled = false; });
  scheduled = true;
}, {passive:true});
document.querySelector('.find').hidden = false;
search(false);
