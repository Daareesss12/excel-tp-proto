import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useSession } from './context/SessionContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import WorkspacePage from './pages/WorkspacePage';
import ReflectionPage from './pages/ReflectionPage';

function RequireProfile({ children }) {
  const { profile } = useSession();
  return profile ? children : <Navigate to="/" replace />;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <a href="#konten" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-surface focus:p-2">
        Lewati ke konten
      </a>
      <Navbar />
      <ScrollToTop />
      <main id="konten">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<RequireProfile><DashboardPage /></RequireProfile>} />
          <Route path="/kasus/:caseId" element={<RequireProfile><WorkspacePage /></RequireProfile>} />
          <Route path="/kasus/:caseId/refleksi" element={<RequireProfile><ReflectionPage /></RequireProfile>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
