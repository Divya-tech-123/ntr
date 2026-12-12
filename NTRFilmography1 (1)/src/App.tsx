import {useEffect, useState} from 'react';
import {BrowserRouter, Navigate, Route, Routes, useLocation} from 'react-router-dom';
import {BackToTop} from './components/BackToTop.tsx';
import {Footer} from './components/Footer.tsx';
import {Navbar} from './components/Navbar.tsx';
import {SearchModal} from './components/SearchModal.tsx';
import {ArchiveProvider} from './context/ArchiveContext.tsx';
import {AboutPage} from './pages/AboutPage.tsx';
import {AdminPage} from './pages/AdminPage.tsx';
import {AwardsPage} from './pages/AwardsPage.tsx';
import {FanIdentityPage} from './pages/FanIdentityPage.tsx';
import {HomePage} from './pages/HomePage.tsx';
import {MovieDetailPage} from './pages/MovieDetailPage.tsx';
import {MoviesPage} from './pages/MoviesPage.tsx';
import {SongsPage} from './pages/SongsPage.tsx';
import {TrailersPage} from './pages/TrailersPage.tsx';

function ScrollToTop() {
  const {pathname} = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#070709] text-[#F4F3EF]">
      <ScrollToTop />
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/movies" element={<MoviesPage />} />
          <Route path="/movie/:id" element={<MovieDetailPage />} />
          <Route path="/trailers" element={<TrailersPage />} />
          <Route path="/songs" element={<SongsPage />} />
          <Route path="/awards" element={<AwardsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/fan-identity" element={<FanIdentityPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/filmography" element={<Navigate to="/movies" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <BackToTop />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ArchiveProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ArchiveProvider>
  );
}
