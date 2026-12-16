import { Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { PROTECTED_ROUTES, PUBLIC_ROUTES } from '@/config/routes';
import { AboutPage } from '@/pages/AboutPage';
import { HomePage } from '@/pages/HomePage';
import { LearningPage } from '@/pages/LearningPage';
import { LibraryPage } from '@/pages/LibraryPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { RecognitionPage } from '@/pages/RecognitionPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ProtectedRouteGuard } from './ProtectedRouteGuard';

export function AppRoutes() {
  return (
    <AppLayout>
      <Routes>
        {/* Rutas públicas */}
        <Route path={PUBLIC_ROUTES.home} element={<HomePage />} />
        <Route path={PUBLIC_ROUTES.recognition} element={<RecognitionPage />} />
        <Route path={PUBLIC_ROUTES.library} element={<LibraryPage />} />
        <Route path={PUBLIC_ROUTES.learning} element={<LearningPage />} />
        <Route path={PUBLIC_ROUTES.privacy} element={<PrivacyPage />} />
        <Route path={PUBLIC_ROUTES.about} element={<AboutPage />} />
        <Route path={PUBLIC_ROUTES.login} element={<LoginPage />} />
        <Route path={PUBLIC_ROUTES.register} element={<RegisterPage />} />

        {/* Rutas protegidas futuras (estrictamente bloqueadas hasta Entrega 1.3) */}
        {PROTECTED_ROUTES.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={<ProtectedRouteGuard route={route} />}
          />
        ))}

        {/* Página 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppLayout>
  );
}
