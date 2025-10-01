// App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './redux/store';
import LoginForm from './components/LoginForm';
import Interviewee from './pages/Interviewee';
import Interviewer from './pages/Interviewer';

const App = () => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      const userData = JSON.parse(currentUser);
      setUser(userData);
      setUserRole(userData.role);
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setUserRole(userData.role);
  };

  const handleRoleSelect = (role) => {
    setUserRole(role);
  };

  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        <Router>
          <div className="App">
            <Routes>
              <Route 
                path="/login" 
                element={
                  user ? 
                    <Navigate to={user.role === 'interviewee' ? '/interviewee' : '/interviewer'} /> 
                    : <LoginForm onLogin={handleLogin} onRoleSelect={handleRoleSelect} />
                } 
              />
              <Route 
                path="/interviewee" 
                element={
                  user && userRole === 'interviewee' ? 
                    <Interviewee /> : <Navigate to="/login" />
                } 
              />
              <Route 
                path="/interviewer" 
                element={
                  user && userRole === 'interviewer' ? 
                    <Interviewer /> : <Navigate to="/login" />
                } 
              />
              <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
          </div>
        </Router>
      </PersistGate>
    </Provider>
  );
};

export default App;