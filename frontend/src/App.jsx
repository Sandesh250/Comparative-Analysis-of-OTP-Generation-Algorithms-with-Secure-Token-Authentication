import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Register from './pages/Register';
import Login from './pages/Login';
import OTPPage from './pages/OTPPage';
import Dashboard from './pages/Dashboard';
import Documentation from './pages/Documentation';
import { setToken, clearToken } from './utils/api';
import './App.css';

/**
 * App — Main Application with Client-Side Routing
 * Uses react-router-dom for navigation.
 */
export default function App() {
  const [user, setUser] = useState(null);
  const [tempUserId, setTempUserId] = useState(null); // For passing between Login and OTP
  const [tempUserPhone, setTempUserPhone] = useState(''); // For displaying phone in verification page

  const handleLoginSuccess = (userId, phoneNumber) => {
    setTempUserId(userId);
    setTempUserPhone(phoneNumber || '');
  };

  const handleOTPVerify = (loginData) => {
    setToken(loginData.jwt_token);
    setUser({
      user_id: loginData.user_id,
      username: loginData.username,
      phone_number: loginData.phone_number || '',
    });
  };

  const handleLogout = () => {
    clearToken();
    setUser(null);
    setTempUserId(null);
    setTempUserPhone('');
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Register />} />
        <Route 
          path="/login" 
          element={
            user ? <Navigate to="/dashboard" replace /> : <Login onLoginSuccess={handleLoginSuccess} />
          } 
        />
        <Route 
          path="/otp" 
          element={
            user ? <Navigate to="/dashboard" replace /> : 
            tempUserId ? <OTPPage userId={tempUserId} phoneNumber={tempUserPhone} onVerify={handleOTPVerify} /> : 
            <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/documentation" 
          element={<Documentation user={user} onLogout={handleLogout} />} 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
