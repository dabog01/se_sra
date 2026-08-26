// src/App.tsx
import { useState } from 'react';
import './App.css';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DiagnosisGuided from './pages/DiagnosisGuided';
import HistoryPage from './pages/History';
import HistoryDetailPage from './pages/HistoryDetail';
import type { User } from './types/user';

type Page = 'login' | 'dashboard' | 'diagnosis' | 'history' | 'detail';

interface AuthState {
  token: string | null;
  user: User | null;
}

function App() {
  const [page, setPage] = useState<Page>('login');
  const [auth, setAuth] = useState<AuthState>({ token: null, user: null });
  const [selectedConsultationId, setSelectedConsultationId] =
    useState<number | null>(null);

  const isAuthenticated = !!auth.token && !!auth.user;

  const handleLoginSuccess = (token: string, user: User) => {
    setAuth({ token, user });
    setPage('dashboard');
  };

  const handleLogout = () => {
    setAuth({ token: null, user: null });
    setSelectedConsultationId(null);
    setPage('login');
  };

  const handleNavigate = (target: Page) => {
    setPage(target);
  };

  const handleOpenHistoryDetail = (id: number) => {
    setSelectedConsultationId(id);
    setPage('detail');
  };

  const renderPage = () => {
    if (!isAuthenticated || !auth.token || !auth.user) {
      return <Login onLogin={handleLoginSuccess} />;
    }

    switch (page) {
      case 'dashboard':
        return (
          <Dashboard
            onLogout={handleLogout}
            onNavigate={(dest) => handleNavigate(dest)}
            currentUser={auth.user}
          />
        );
      case 'diagnosis':
        return (
          <DiagnosisGuided
            token={auth.token}
            onNavigate={() => handleNavigate('dashboard')}
          />
        );
      case 'history':
        return (
          <HistoryPage
            token={auth.token}
            onBack={() => handleNavigate('dashboard')}
            onOpenDetail={handleOpenHistoryDetail}
          />
        );
      case 'detail':
        if (!selectedConsultationId) {
          return (
            <HistoryPage
              token={auth.token}
              onBack={() => handleNavigate('dashboard')}
              onOpenDetail={handleOpenHistoryDetail}
            />
          );
        }
        return (
          <HistoryDetailPage
            token={auth.token}
            consultationId={selectedConsultationId}
            onBack={() => handleNavigate('history')}
          />
        );
      default:
        return <Login onLogin={handleLoginSuccess} />;
    }
  };

  return <div className="app">{renderPage()}</div>;
}

export default App;
