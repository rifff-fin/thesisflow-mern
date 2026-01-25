import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Search from './pages/Search';
import Wishlist from './pages/Wishlist';
import VerificationRequest from './pages/VerificationRequest';
import VerificationManagement from './pages/VerificationManagement';
import ThesisWorkflow from './pages/ThesisWorkflow';
import Groups from './pages/Groups';
import Requests from './pages/Requests';
import Documents from './pages/Documents';
import Meetings from './pages/Meetings';
import TaskBoard from './pages/TaskBoard';
import Chat from './pages/Chat';
import Announcements from './pages/Announcements';
import Certificates from './pages/Certificates';
import VerifyCertificate from './pages/VerifyCertificate';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <p>Loading...</p>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <p>Loading...</p>
      </div>
    );
  }

  return !user ? children : <Navigate to="/dashboard" />;
};

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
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
        path="/dashboard"
        element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <Layout>
              <Profile />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/profile/:userId"
        element={
          <PrivateRoute>
            <Layout>
              <Profile />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/search"
        element={
          <PrivateRoute>
            <Layout>
              <Search />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/wishlist"
        element={
          <PrivateRoute>
            <Layout>
              <Wishlist />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/verification-request"
        element={
          <PrivateRoute>
            <Layout>
              <VerificationRequest />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/verification-management"
        element={
          <PrivateRoute>
            <Layout>
              <VerificationManagement />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/workflow"
        element={
          <PrivateRoute>
            <Layout>
              <ThesisWorkflow />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/groups"
        element={
          <PrivateRoute>
            <Layout>
              <Groups />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/requests"
        element={
          <PrivateRoute>
            <Layout>
              <Requests />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/documents/:groupId"
        element={
          <PrivateRoute>
            <Layout>
              <Documents />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/meetings"
        element={
          <PrivateRoute>
            <Layout>
              <Meetings />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/meetings/:groupId"
        element={
          <PrivateRoute>
            <Layout>
              <Meetings />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/taskboard/:groupId"
        element={
          <PrivateRoute>
            <Layout>
              <TaskBoard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/chat"
        element={
          <PrivateRoute>
            <Layout>
              <Chat />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/announcements"
        element={
          <PrivateRoute>
            <Layout>
              <Announcements />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/certificates"
        element={
          <PrivateRoute>
            <Layout>
              <Certificates />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/verify/:certificateId"
        element={<VerifyCertificate />}
      />
      <Route
        path="/verify-certificate/:certificateId"
        element={<VerifyCertificate />}
      />
    </Routes>
  );
}

export default App;