const slug = 'your-peace-was-paid-for-in-blood';

export const bookEssay = {
  slug,
  path: `/books/${slug}/`,
  title: 'Your Peace Was Paid For In Blood. Just Not Yours.',
  author: 'Lovepreet Singh',
  description: 'From Ashoka’s conquest of Kalinga to Partition, an essay on who has paid for peace and freedom, and what can sustain them today.',
  published: '2026-12-05',
  displayDate: '5 December 2026',
  image: `/og/books-${slug}.png`,
};

export function bookEssayContent(markdown) {
  const [title, ...blocks] = markdown.trim().split(/\r?\n(?:[\t ]*\r?\n)+/);
  const sourceSection = blocks.indexOf('## Sources');
  if (title !== `# ${bookEssay.title}` || sourceSection < 1) {
    throw new Error('The essay must have its published title, prose and a Sources section.');
  }
  const prose = blocks.slice(0, sourceSection).map(text =>
    text.startsWith('## ') ? { heading: text.slice(3) } : { paragraph: text }
  );
  const sources = blocks.slice(sourceSection + 1).flatMap(block => block.split(/\r?\n/)).map(line => {
    const match = line.match(/^- \[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/);
    if (!match) throw new Error(`Invalid essay source link: ${line}`);
    return { label: match[1], href: match[2] };
  });
  return { prose, sources };
}
