import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import ServiceHistory from './components/ServiceHistory'
import PrivateRoute from './components/PrivateRoute';
import Register from './components/Register';

export default function App() {
  return (
    <BrowserRouter basename="/">
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/service-history/:id"
          element={
            <PrivateRoute>
              <ServiceHistoryWrapper />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

function ServiceHistoryWrapper() {
  const navigate = useNavigate();
  return <ServiceHistory onClose={() => navigate('/dashboard')} />;
}