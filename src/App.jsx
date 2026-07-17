import { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import RoleBasedRoute from './components/RoleBasedRoute.jsx';
import FullScreenLoader from './components/FullScreenLoader.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Unauthorized from './pages/Unauthorized.jsx';
import NotFound from './pages/NotFound.jsx';
import { routes } from './config/routes.jsx';

export default function App() {
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Everything below requires a valid, non-expired session */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            {routes.map(({ pageKey, path, component: Component }) => (
              <Route key={path} element={<RoleBasedRoute pageKey={pageKey} />}>
                <Route path={path} element={<Component />} />
              </Route>
            ))}
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
