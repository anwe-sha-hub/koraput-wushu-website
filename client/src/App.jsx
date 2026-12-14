import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AboutUsPage } from './pages/AboutUsPage.jsx';
import { AboutWushuPage } from './pages/AboutWushuPage.jsx';
import { AchievementsPage } from './pages/AchievementsPage.jsx';
import { ContactUsPage } from './pages/ContactUsPage.jsx';
import { DojosPage } from './pages/DojosPage.jsx';
import { EventDetailPage } from './pages/EventDetailPage.jsx';
import { EventsPage } from './pages/EventsPage.jsx';
import { FaqsPage } from './pages/FaqsPage.jsx';
import { GalleryPage } from './pages/GalleryPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { MembersPage } from './pages/MembersPage.jsx';
import { NewsDetailPage } from './pages/NewsDetailPage.jsx';
import { NewsPage } from './pages/NewsPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { RecognitionsPage } from './pages/RecognitionsPage.jsx';

function ScrollToTopOnRouteChange() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ScrollToTopOnRouteChange />
        <MainLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about-us" element={<AboutUsPage />} />
            <Route path="/about-wushu" element={<AboutWushuPage />} />
            <Route path="/members" element={<MembersPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/news/:slug" element={<NewsDetailPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:eventId" element={<EventDetailPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/recognitions" element={<RecognitionsPage />} />
            <Route path="/dojos" element={<DojosPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/contact-us" element={<ContactUsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
