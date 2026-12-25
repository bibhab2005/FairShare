import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Analytics } from '@vercel/analytics/react';
import { useAuth } from './features/auth/context/AuthContext';
import LightParticles from './core/components/LightParticles';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import GroupDetails from './pages/GroupDetails';
import Home from './pages/Home';
import AboutUs from './pages/AboutUs';
import SetUsername from './pages/SetUsername';
import JoinGroup from './pages/JoinGroup';
import QuickSplit from './pages/QuickSplit';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={36} className="text-brand-400 animate-spin" />
          <p className="text-slate-400 text-sm">Loading FairShare...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?returnUrl=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (!user.username && location.pathname !== '/set-username') {
    return <Navigate to={`/set-username?returnUrl=${encodeURIComponent(location.pathname)}`} replace />;
  }

  const localReturn = sessionStorage.getItem('authRedirectUrl');
  if (localReturn) {
    sessionStorage.removeItem('authRedirectUrl');
    return <Navigate to={localReturn} replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  if (user) {
    const params = new URLSearchParams(location.search);
    const urlReturn = params.get('returnUrl');
    const localReturn = sessionStorage.getItem('authRedirectUrl');
    
    const returnUrl = urlReturn || localReturn;
    
    if (returnUrl) {
      sessionStorage.removeItem('authRedirectUrl');
      return <Navigate to={returnUrl} replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path="/"
        element={
          <PublicRoute>
            <Home />
          </PublicRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:id"
        element={
          <ProtectedRoute>
            <GroupDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/set-username"
        element={
          <ProtectedRoute>
            <SetUsername />
          </ProtectedRoute>
        }
      />
      <Route
        path="/join/:id"
        element={
          <ProtectedRoute>
            <JoinGroup />
          </ProtectedRoute>
        }
      />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/quick-split" element={<QuickSplit />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};


const App = () => {
  return (
    <BrowserRouter>
      <SpeedInsights />
      <Analytics />
      <Toaster 
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#ffffff',
            color: '#171717',
            border: '1px solid #e5e5e5',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
            borderRadius: '1rem',
            padding: '16px',
            fontSize: '14px',
            fontWeight: '500',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#ffffff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
        }}
      />
      <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 bg-[length:200%_200%] animate-bg-pan text-slate-800 relative">
        {/* Subtle Ambient Grainy Texture */}
        <div 
          className="absolute inset-0 z-0 opacity-[0.15] mix-blend-overlay bg-cover bg-center bg-no-repeat pointer-events-none"
          style={{ backgroundImage: "url('/assets/dashboard-bg.jpg')" }}
        />
        <LightParticles />
        <div className="relative z-10">
          <AppRoutes />
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
