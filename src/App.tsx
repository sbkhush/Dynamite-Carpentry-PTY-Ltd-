import { useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { WorkspaceLayout } from './components/workspace/WorkspaceLayout';
import { WorkspaceAuthProvider } from './contexts/WorkspaceAuthContext';
import { testConnection } from './lib/firebase';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ProcessPage } from './pages/ProcessPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsPage as PublicProjectsPage } from './pages/ProjectsPage';
import { QuotePage } from './pages/QuotePage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { TermsPage } from './pages/TermsPage';
import { ActivityLogPage } from './pages/workspace/ActivityLogPage';
import { AnalyticsPage } from './pages/workspace/AnalyticsPage';
import { AttendancePage } from './pages/workspace/AttendancePage';
import { CompanySettingsPage } from './pages/workspace/CompanySettingsPage';
import { CustomerPortalPage } from './pages/workspace/CustomerPortalPage';
import { DailyReportsPage } from './pages/workspace/DailyReportsPage';
import { DocumentsPage } from './pages/workspace/DocumentsPage';
import { EnquiriesPage } from './pages/workspace/EnquiriesPage';
import { ExpensesPage } from './pages/workspace/ExpensesPage';
import { FinancialsPage } from './pages/workspace/FinancialsPage';
import { NotificationsPage } from './pages/workspace/NotificationsPage';
import { PortfolioManagerPage } from './pages/workspace/PortfolioManagerPage';
import { ProfilePage } from './pages/workspace/ProfilePage';
import { ProjectsPage as WorkspaceProjectsPage } from './pages/workspace/ProjectsPage';
import { QuotesPage } from './pages/workspace/QuotesPage';
import { SchedulePage } from './pages/workspace/SchedulePage';
import { SubcontractorInvoicesPage } from './pages/workspace/SubcontractorInvoicesPage';
import { TasksPage } from './pages/workspace/TasksPage';
import { TeamPage } from './pages/workspace/TeamPage';
import { WorkspaceDashboardPage } from './pages/workspace/WorkspaceDashboardPage';
import { WorkspaceInvitePage } from './pages/workspace/WorkspaceInvitePage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141414]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#C2410C] focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  useEffect(() => {
    void testConnection();
  }, []);

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ErrorBoundary>
        <WorkspaceAuthProvider>
          <ScrollToTop />
          <Routes>
            {/* Public Marketing Website (Preserved Intact) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/index.html" element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/projects" element={<PublicProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/process" element={<ProcessPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/quote" element={<QuotePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Future-Ready Read-Only Customer Portal */}
            <Route path="/portal" element={<CustomerPortalPage />} />

            {/* Team Invitation Onboarding */}
            <Route path="/workspace/invite" element={<WorkspaceInvitePage />} />

            {/* Dynamite Workspace (Business & Workforce Management Platform) */}
            <Route path="/workspace" element={<WorkspaceLayout />}>
              <Route index element={<WorkspaceDashboardPage />} />
              <Route path="enquiries" element={<EnquiriesPage />} />
              <Route path="quotes" element={<QuotesPage />} />
              <Route path="projects" element={<WorkspaceProjectsPage />} />
              <Route path="portfolio" element={<PortfolioManagerPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="schedule" element={<SchedulePage />} />
              <Route path="reports" element={<DailyReportsPage />} />
              <Route path="attendance" element={<AttendancePage />} />
              <Route path="documents" element={<DocumentsPage />} />
              <Route path="my-invoices" element={<SubcontractorInvoicesPage />} />
              <Route path="team" element={<TeamPage />} />
              <Route path="financials" element={<FinancialsPage />} />
              <Route path="expenses" element={<ExpensesPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="activity" element={<ActivityLogPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<CompanySettingsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Routes>
        </WorkspaceAuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
