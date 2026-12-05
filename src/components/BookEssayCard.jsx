import { Link } from 'react-router-dom';
import { bookEssay } from '../data/bookEssay';
import './BookEssay.css';

export default function BookEssayCard() {
  return (
    <article className="book-essay-card">
      <Link to={bookEssay.path}>
        <p className="book-essay-card__byline">Essay by {bookEssay.author}</p>
        <h2>{bookEssay.title}</h2>
        <p>{bookEssay.description}</p>
        <span className="book-essay-card__action">Read the essay <span aria-hidden="true">→</span></span>
      </Link>
    </article>
  );
}
