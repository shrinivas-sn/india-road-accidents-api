import React, { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { metaForPath } from './content/pageMeta';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import DocsPage from './pages/DocsPage';
import PlaygroundPage from './pages/PlaygroundPage';
import GuidesIndexPage from './pages/GuidesIndexPage';
import GuideDetailPage from './pages/GuideDetailPage';
import StatusPage from './pages/StatusPage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';

export default function AppContent() {
  const { pathname } = useLocation();
  // Keep the tab title right after in-app navigation.
  useEffect(() => {
    document.title = metaForPath(pathname).title;
  }, [pathname]);

  return (
    <ErrorBoundary>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/playground" element={<PlaygroundPage />} />
          <Route path="/guides" element={<GuidesIndexPage />} />
          <Route path="/guides/:slug" element={<GuideDetailPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </ErrorBoundary>
  );
}
