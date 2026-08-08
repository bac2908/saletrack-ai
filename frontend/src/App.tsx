import { BrowserRouter, Route, Routes } from 'react-router';
import PublicOnly from './components/auth/PublicOnly';
import RequireAuth from './components/auth/RequireAuth';
import MainLayout from './components/layout/MainLayout';
import AgenciesPage from './pages/AgenciesPage';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';
import LoginPage from './pages/LoginPage';
import SalesPage from './pages/SalesPage';
import TrackRecordsPage from './pages/TrackRecordsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="login"
          element={
            <PublicOnly>
              <LoginPage />
            </PublicOnly>
          }
        />
        <Route element={<RequireAuth />}>
          <Route element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="sales" element={<SalesPage />} />
            <Route path="agencies" element={<AgenciesPage />} />
            <Route path="track-records" element={<TrackRecordsPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
