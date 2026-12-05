import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookEssay, bookEssayContent } from '../data/bookEssay';
import markdown from '../data/book-essays/your-peace-was-paid-for-in-blood.md?raw';
import '../components/BookEssay.css';
import '../components/Prose.css';

const { prose, sources } = bookEssayContent(markdown);

export default function BookEssay() {
  useEffect(() => {
    const previous = document.title;
    document.title = `${bookEssay.title} | ${bookEssay.author}`;
    return () => { document.title = previous; };
  }, []);

  return (
    <article className="book-essay container">
      <header className="book-essay__header">
        <nav aria-label="Breadcrumb"><Link className="link" to="/books/">Books</Link></nav>
        <h1>{bookEssay.title}</h1>
        <p>By {bookEssay.author} · <time dateTime={bookEssay.published}>{bookEssay.displayDate}</time></p>
      </header>
      <div className="book-essay__body prose">
        {prose.map(({ heading, paragraph }) =>
          heading ? <h2 key={heading}>{heading}</h2> : <p key={paragraph}>{paragraph}</p>
        )}
        <h2>Sources</h2>
        <ul>
          {sources.map(({ label, href }) => <li key={href}><a href={href}>{label}</a></li>)}
        </ul>
      </div>
      <Link className="link" to="/books/">Back to Books</Link>
    </article>
  );
}
