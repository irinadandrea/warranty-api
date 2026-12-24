import { type ReactNode, useSyncExternalStore } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SESSION_EVENT, getSession } from './lib/api';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { PanelPage } from './pages/PanelPage';

function useSession() {
  return useSyncExternalStore((notify) => {
    window.addEventListener(SESSION_EVENT, notify);
    return () => window.removeEventListener(SESSION_EVENT, notify);
  }, getSession);
}

export function App() {
  const session = useSession();
  const guest = (page: ReactNode) => (session ? <Navigate to="/panel" replace /> : page);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage signedIn={!!session} />} />
        <Route path="/ingresar" element={guest(<AuthPage key="login" mode="login" />)} />
        <Route path="/registro" element={guest(<AuthPage key="register" mode="register" />)} />
        <Route
          path="/panel"
          element={session ? <PanelPage label={session.label} /> : <Navigate to="/ingresar" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
