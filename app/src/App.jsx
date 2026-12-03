import React, { useEffect, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Layout from './components/layout/Layout';
import PageTransition from './components/layout/PageTransition';
import { PortalProvider } from './components/motion/PortalContext';
import Home from './pages/Home';
import WorkIndex from './pages/WorkIndex';
import ProjectTemplate from './pages/ProjectTemplate';
import About from './pages/About';
import Contact from './pages/Contact';
import SiteMap from './pages/SiteMap';
import NotFound from './pages/NotFound';
import { projects } from './data/content';
import { setSide } from './data/sideStore';
import { applyRouteMeta } from './data/routeMeta';

gsap.registerPlugin(ScrollTrigger);

// Strictly lazy-loaded dev chunk: zero dev code, CSS, or fonts downloaded on design routes (§X6)
const DevApp = React.lazy(() => import('./dev/DevApp'));

function DevLoadingFallback() {
  return (
    <div className="min-h-screen w-full bg-[#121110] text-[#EEE7D7] flex items-center justify-center font-mono text-xs">
      Loading dev workspace...
    </div>
  );
}

function DesignSideRoutes({ location }) {
  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  let currentTheme = 'paper';
  if (location.pathname === '/work') {
    currentTheme = 'work';
  } else if (location.pathname === '/contact') {
    currentTheme = 'contact';
  } else if (location.pathname === '/site-map') {
    currentTheme = 'sitemap';
  } else if (location.pathname.startsWith('/work/')) {
    const slug = location.pathname.replace('/work/', '');
    const found = projects.find((p) => p.slug === slug);
    if (found && found.theme) {
      currentTheme = found.theme;
    }
  }

  return (
    <Layout currentTheme={currentTheme}>
      <AnimatePresence mode="wait">
        <PageTransition key={location.pathname} pageKey={location.pathname} currentTheme={currentTheme}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<WorkIndex />} />
            <Route path="/work/:slug" element={<ProjectTemplate />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/site-map" element={<SiteMap />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageTransition>
      </AnimatePresence>
    </Layout>
  );
}

function RootRouter() {
  const location = useLocation();
  const isDev = location.pathname === '/dev' || location.pathname.startsWith('/dev/');

  useEffect(() => {
    setSide(isDev ? 'dev' : 'design');
    applyRouteMeta(location.pathname);
  }, [isDev, location.pathname]);

  if (isDev) {
    return (
      <Suspense fallback={<DevLoadingFallback />}>
        <Routes>
          <Route path="/dev/*" element={<DevApp />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <Routes>
      <Route path="*" element={<DesignSideRoutes location={location} />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <PortalProvider>
        <RootRouter />
      </PortalProvider>
    </Router>
  );
}
