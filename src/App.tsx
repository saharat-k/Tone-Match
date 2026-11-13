import { lazy, Suspense } from 'react';
import { createHashRouter, Link, Outlet, RouterProvider, useLocation } from 'react-router';
import { I18nProvider, useI18n } from './lib/i18n';
import { ErrorBoundary } from './components/ErrorBoundary';

const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const Analyze = lazy(() => import('./pages/Analyze').then((m) => ({ default: m.Analyze })));
const Result = lazy(() => import('./pages/Result').then((m) => ({ default: m.Result })));
const Method = lazy(() => import('./pages/Method').then((m) => ({ default: m.Method })));
const Privacy = lazy(() => import('./pages/Privacy').then((m) => ({ default: m.Privacy })));

export function PageFallback() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-rose-quartz-500 border-t-transparent" />
      <span className="text-xs font-medium tracking-wide text-obsidian-500">
        ToneMatch Studio...
      </span>
    </div>
  );
}

export function Layout() {
  const { lang, setLang, t } = useI18n();
  const location = useLocation();

  const navLinks = [
    { to: '/analyze', labelTh: 'วิเคราะห์สีผิว', labelEn: 'Analyze Studio' },
    { to: '/method', labelTh: 'วิธีการคำนวณ', labelEn: 'Methodology' },
    { to: '/privacy', labelTh: 'ความเป็นส่วนตัว', labelEn: 'Privacy Pledge' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-obsidian-900 selection:bg-rose-quartz-100 selection:text-rose-quartz-800">
      {/* Floating Glassmorphic Header */}
      <header className="sticky top-3 z-40 px-3 sm:px-6">
        <div className="max-w-6xl mx-auto rounded-3xl sm:rounded-full glass-surface px-4 sm:px-6 py-2.5 sm:py-0 sm:h-16 flex flex-wrap items-center justify-between gap-y-2 gap-x-3 shadow-studio transition-all duration-300">
          {/* Brand Mark */}
          <Link to="/" className="group flex items-center gap-2.5 shrink-0">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-rose-quartz-500 via-rose-quartz-200 to-sage-500 p-0.5 shadow-xs transition-transform duration-300 group-hover:scale-105">
              <span className="h-full w-full rounded-full bg-white flex items-center justify-center">
                <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-br from-rose-quartz-500 to-rose-quartz-400 opacity-90" />
              </span>
            </span>
            <div className="flex flex-col">
              <span className="font-display font-bold text-base sm:text-lg tracking-tight text-obsidian-900">
                Tone<span className="text-rose-quartz-600">Match</span>
              </span>
              <span className="hidden sm:inline text-[9px] -mt-1 font-medium tracking-wider text-obsidian-400 uppercase">
                Personal Color & Shade Studio
              </span>
            </div>
          </Link>

          {/* Navigation & Language Controls */}
          <nav className="flex flex-wrap items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium">
            {navLinks.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`whitespace-nowrap rounded-full px-3 sm:px-4 py-1.5 transition-all duration-200 ${
                    active
                      ? 'bg-obsidian-900 text-white font-semibold shadow-sm'
                      : 'text-obsidian-700 hover:text-obsidian-900 hover:bg-white'
                  }`}
                >
                  {t(link.labelTh, link.labelEn)}
                </Link>
              );
            })}

            {/* Tactile Language Pill Toggle */}
            <button
              type="button"
              onClick={() => setLang(lang === 'th' ? 'en' : 'th')}
              className="ml-0.5 sm:ml-2 whitespace-nowrap rounded-full border border-obsidian-200 bg-white px-2.5 sm:px-3 py-1 text-xs font-semibold text-obsidian-800 shadow-xs hover:border-obsidian-900 transition active:scale-95 cursor-pointer"
              title="Switch Language"
            >
              {lang === 'th' ? '🇹🇭 TH | EN' : '🇬🇧 EN | TH'}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <ErrorBoundary>
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* Refined Minimalist Luxury Footer */}
      <footer className="mt-auto border-t border-pearl-200/80 bg-white/50 backdrop-blur-md py-6 text-xs text-obsidian-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-sage-500 animate-pulse" />
            <span className="font-medium text-obsidian-700">
              ToneMatch — Open Source Cosmetic Colorimetry & Foundation Finder
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-[11px] text-obsidian-400">
            <span>Monk Skin Tone Scale (CC BY 4.0, Google)</span>
            <span>•</span>
            <span>The Pudding Foundation DB (MIT)</span>
            <span>•</span>
            <span className="text-sage-600 font-medium">100% Client-Side Privacy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

const router =
  typeof window !== 'undefined'
    ? createHashRouter([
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
      ])
    : null;

export function App() {
  if (!router) {
    return (
      <I18nProvider>
        <Layout />
      </I18nProvider>
    );
  }

  return (
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>
  );
}
