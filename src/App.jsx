import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
const Landing = lazy(() => import('./pages/landing/Landing'));
const Login = lazy(() => import('./pages/landing/Login'));
const MainDashboard = lazy(() => import('./pages/dashboard/MainDashboard'));
const KPIDrillDown = lazy(() => import('./pages/dashboard/KPIDrillDown'));
const RecordRegister = lazy(() => import('./pages/dashboard/RecordRegister'));
const DataImport = lazy(() => import('./pages/dashboard/DataImport'));
const ValidationPage = lazy(() => import('./pages/dashboard/ValidationPage'));
const ExclusionsPage = lazy(() => import('./pages/dashboard/ExclusionsPage'));
const DataQualityPage = lazy(() => import('./pages/dashboard/DataQualityPage'));
const ReportsPage = lazy(() => import('./pages/dashboard/ReportsPage'));
const AuditLog = lazy(() => import('./pages/dashboard/AuditLog'));
const KPIConfig = lazy(() => import('./pages/dashboard/KPIConfig'));
const UserManagement = lazy(() => import('./pages/dashboard/UserManagement'));
import RouteLoader from './components/RouteLoader';
import SiteMotion from './components/SiteMotion';

function KPIMonitor() {
  // Reuse Dashboard but with different title context
  return <MainDashboard />;
}

export default function App() {
  return (
    <BrowserRouter>
      <SiteMotion>
      <RouteLoader />
      <Suspense fallback={<div className="route-fallback" role="status" aria-live="polite">Loading page…</div>}>
      <Routes>
        {/* Landing */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* Dashboard */}
        <Route path="/dashboard" element={<MainDashboard />} />
        <Route path="/dashboard/kpis" element={<KPIMonitor />} />
        <Route path="/dashboard/drilldown" element={<KPIDrillDown />} />
        <Route path="/dashboard/records" element={<RecordRegister />} />
        <Route path="/dashboard/import" element={<DataImport />} />
        <Route path="/dashboard/validation" element={<ValidationPage />} />
        <Route path="/dashboard/exclusions" element={<ExclusionsPage />} />
        <Route path="/dashboard/quality" element={<DataQualityPage />} />
        <Route path="/dashboard/reports" element={<ReportsPage />} />
        <Route path="/dashboard/audit" element={<AuditLog />} />
        <Route path="/dashboard/kpi-config" element={<KPIConfig />} />
        <Route path="/dashboard/users" element={<UserManagement />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      </SiteMotion>
    </BrowserRouter>
  );
}
