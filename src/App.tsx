import { lazy, Suspense } from 'react';
import { createHashRouter, Link, Outlet, RouterProvider } from 'react-router';
import { I18nProvider, useI18n } from './lib/i18n';
import { ErrorBoundary } from './components/ErrorBoundary';

const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const Analyze = lazy(() => import('./pages/Analyze').then((m) => ({ default: m.Analyze })));
const Result = lazy(() => import('./pages/Result').then((m) => ({ default: m.Result })));
const Method = lazy(() => import('./pages/Method').then((m) => ({ default: m.Method })));
const Privacy = lazy(() => import('./pages/Privacy').then((m) => ({ default: m.Privacy })));

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent" />
    </div>
  );
}

function Layout() {
  const { lang, setLang, t } = useI18n();

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <span className="inline-block h-5 w-5 rounded-full bg-gradient-to-tr from-amber-600 via-rose-400 to-amber-200 border border-stone-300" />
            <span>ToneMatch</span>
          </Link>

          <nav className="flex items-center gap-4 text-xs sm:text-sm font-medium text-stone-700">
            <Link to="/analyze" className="hover:text-stone-950">
              {t('วิเคราะห์สีผิว', 'Analyze')}
            </Link>
            <Link to="/method" className="hover:text-stone-950">
              {t('วิธีการคำนวณ', 'Method')}
            </Link>
            <Link to="/privacy" className="hover:text-stone-950">
              {t('ความเป็นส่วนตัว', 'Privacy')}
            </Link>
            <button
              type="button"
              onClick={() => setLang(lang === 'th' ? 'en' : 'th')}
              className="rounded-lg border border-stone-300 bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-800 hover:bg-stone-200"
            >
              {lang === 'th' ? 'TH | EN' : 'EN | TH'}
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        <ErrorBoundary>
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      <footer className="border-t border-stone-200 bg-white py-5 text-center text-xs text-stone-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2">
          <span>ToneMatch · Open Source Cosmetic Undertone & Shade Matcher (MIT)</span>
          <span>MST Scale (CC BY 4.0) · The Pudding Shades (MIT)</span>
        </div>
      </footer>
    </div>
  );
}

const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'analyze', element: <Analyze /> },
      { path: 'result', element: <Result /> },
      { path: 'method', element: <Method /> },
      { path: 'privacy', element: <Privacy /> },
    ],
  },
]);

export function App() {
  return (
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>
  );
}
