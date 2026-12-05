import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Nav from './components/Nav';
import Footer from './components/Footer';
import ScrollProgress from './components/ScrollProgress';
import ErrorBoundary from './components/ErrorBoundary';
import { pageSurfaceForPath, syncThemeColor } from './pageSurface';
import { bookEssay } from './data/bookEssay';
import '@fontsource/eb-garamond/400.css';
import '@fontsource/eb-garamond/400-italic.css';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/600.css';
import '@fontsource/source-serif-4/400.css';

const Writing = lazy(() => import('./pages/Writing'));
// A direct homepage visit must have its hero ready before mounting the frame;
// otherwise the footer briefly becomes the largest visible loading element.
const onHome = typeof window !== 'undefined'
  && window.location.pathname.replace(/\/+$/, '') === `${import.meta.env.BASE_URL.replace(/\/+$/, '')}/original`;
const ClassicHome = onHome
  ? (await import('./pages/ClassicHome')).default
  : lazy(() => import('./pages/ClassicHome'));
const Topic = lazy(() => import('./pages/Topic'));
const Article = lazy(() => import('./pages/Article'));
const Books = lazy(() => import('./pages/Books'));
const MyBooks = lazy(() => import('./pages/MyBooks'));
const Book = lazy(() => import('./pages/Book'));
const BookEssay = lazy(() => import('./pages/BookEssay'));
const Study = lazy(() => import('./pages/Study'));
const Press = lazy(() => import('./pages/Press'));
const PressFeature = lazy(() => import('./pages/Press').then(module => ({ default: module.PressFeature })));

function LegacyEditionRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: '/', search, hash }} replace />;
}

function NotFound() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Page not found | Lovepreet Singh';
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <section className="not-found">
      <p className="archive-label">404 · Page not found</p>
      <h1>This page could not be found.</h1>
      <p>The address may have changed, or the page may never have existed.</p>
      <div>
        <Link to="/" className="btn">Return home</Link>
        <Link to="/writing" className="link">Browse the writing →</Link>
      </div>
    </section>
  );
}

function AppFrame({ isHome, resetKey }) {
  return (
    <>
      <ScrollProgress />
      <div className="surface-noise" aria-hidden="true" />
      <a href="#main" className="skip-link">Skip to content</a>
      <Nav />

      <main id="main" tabIndex="-1" className={isHome ? 'main--home' : 'main--reading'}>
        <ErrorBoundary
          resetKey={resetKey}
          fallback={
            <div className="route-fallback">
              <p>This page could not be opened.</p>
              <div>
                <button type="button" className="btn" onClick={() => window.location.reload()}>
                  Reload page
                </button>
                <Link to="/" className="link">Return home →</Link>
              </div>
            </div>
          }
        >
          <Suspense fallback={<div className="route-fallback" role="status" aria-live="polite">Opening…</div>}>
            <Routes>
              <Route path="/" element={<ClassicHome />} />
              <Route path="/observatory" element={<LegacyEditionRedirect />} />
              <Route path="/press" element={<Press />} />
              <Route path="/press/:slug" element={<PressFeature />} />
              <Route path="/writing" element={<Writing />} />
              <Route path="/writing/:slug" element={<Topic />} />
              <Route path="/hi/writing/:slug" element={<Topic />} />
              <Route path="/pa/writing/:slug" element={<Topic />} />
              <Route path="/writing/:slug/:part" element={<Article />} />
              <Route path="/hi/writing/:slug/:part" element={<Article />} />
              <Route path="/pa/writing/:slug/:part" element={<Article />} />
              <Route path="/books" element={<Books />} />
              <Route path="/my-books" element={<MyBooks />} />
              <Route path="/listen" element={<Navigate to="/writing/" replace />} />
              <Route path="/podcasts" element={<Navigate to="/writing/" replace />} />
              <Route path={bookEssay.path} element={<BookEssay />} />
              <Route path="/books/:book" element={<Book />} />
              <Route path="/books/:book/:study" element={<Study />} />
              <Route path="/hi/books/:book/:study" element={<Study />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  const location = useLocation();
  const previousPath = useRef(location.pathname);
  const isHome = location.pathname === '/';
  const surface = pageSurfaceForPath(location.pathname);

  // Edition links can arrive at an Original homepage section before React
  // inserts it. Restore that anchor after the homepage has mounted.
  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.remove('page-reader', 'page-press');
    if (surface) root.classList.add(surface);
    // Theme, edition and room changes all paint the browser chrome from the
    // actual page colour, rather than competing lists of hard-coded colours.
    const observer = new MutationObserver(syncThemeColor);
    observer.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-experience'] });
    syncThemeColor();
    return () => {
      observer.disconnect();
      if (surface) root.classList.remove(surface);
    };
  }, [surface]);

  useEffect(() => {
    document.body.classList.toggle('is-home', isHome);
    return () => document.body.classList.remove('is-home');
  }, [isHome]);

  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    if (!location.state?.scrollTo) window.scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
  }, [location.pathname, location.state]);

  return <AppFrame isHome={isHome} resetKey={location.key} />;
}
