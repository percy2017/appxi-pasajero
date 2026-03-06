import React, { useState, useEffect } from 'react';

import LoginPage from './pages/LoginPage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import HomePage from './pages/HomePage';

// API Base URL
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';



function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0); // 0=Principal, 1=Historial, 2=Perfil

  // Trip state
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('efectivo');
  const [tripStatus, setTripStatus] = useState(null);
  const [currentTrip, setCurrentTrip] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('pasajero_id');
    if (savedUser) {
      setUser({
        id: localStorage.getItem('pasajero_id'),
        nombre: localStorage.getItem('pasajero_nombre'),
        avatar: localStorage.getItem('pasajero_avatar'),
        telefono: localStorage.getItem('pasajero_telefono')
      });
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('pasajero_id', userData.id);
    localStorage.setItem('pasajero_nombre', userData.nombre);
    localStorage.setItem('pasajero_avatar', userData.avatar);
    localStorage.setItem('pasajero_telefono', userData.telefono);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.clear();
  };

  // Demo mode
  const demoMode = true;
  
  if (!user && demoMode) {
    const demoUser = {
      id: 1,
      nombre: 'Usuario Demo',
      telefono: '+59178746621',
      avatar: 'https://ui-avatars.com/api/?name=Usuario+Demo&background=4CAF50&color=fff&size=100'
    };
    handleLogin(demoUser);
  }

  if (isLoading) {
    return <div style={{ padding: 50, textAlign: 'center' }}>Cargando...</div>;
  }

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 0:
        return (
          <HomePage 
            user={user}
            origin={origin}
            destination={destination}
            setOrigin={setOrigin}
            setDestination={setDestination}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            tripStatus={tripStatus}
            setTripStatus={setTripStatus}
            currentTrip={currentTrip}
            setCurrentTrip={setCurrentTrip}
          />
        );
      case 1:
        return <HistoryPage user={user} />;
      case 2:
        return <ProfilePage user={user} onLogout={handleLogout} />;
      default:
        return null;
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#4CAF50',
        padding: '12px 15px',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0
      }}>
        <h2 style={{ margin: 0, fontSize: '18px' }}>🚕 MotoTaxi</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '14px' }}>{user.nombre}</span>
          {user.avatar && (
            <img 
              src={user.avatar} 
              alt={user.nombre}
              style={{ 
                width: '32px', 
                height: '32px', 
                borderRadius: '50%', 
                border: '2px solid white' 
              }}
            />
          )}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {renderContent()}
      </div>

      {/* Tab Bar - Fixed at bottom */}
      <div style={{
        display: 'flex',
        backgroundColor: 'white',
        borderTop: '2px solid #4CAF50',
        padding: '8px 0',
        flexShrink: 0,
        height: '70px'
      }}>
        <button
          onClick={() => setActiveTab(0)}
          style={{
            flex: 1,
            border: 'none',
            background: activeTab === 0 ? '#E8F5E9' : 'transparent',
            color: activeTab === 0 ? '#4CAF50' : '#666',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <span style={{ fontSize: '24px' }}>🚗</span>
          <span style={{ fontSize: '12px' }}>Solicitar</span>
        </button>
        
        <button
          onClick={() => setActiveTab(1)}
          style={{
            flex: 1,
            border: 'none',
            background: activeTab === 1 ? '#E8F5E9' : 'transparent',
            color: activeTab === 1 ? '#4CAF50' : '#666',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <span style={{ fontSize: '24px' }}>📋</span>
          <span style={{ fontSize: '12px' }}>Historial</span>
        </button>
        
        <button
          onClick={() => setActiveTab(2)}
          style={{
            flex: 1,
            border: 'none',
            background: activeTab === 2 ? '#E8F5E9' : 'transparent',
            color: activeTab === 2 ? '#4CAF50' : '#666',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <span style={{ fontSize: '24px' }}>👤</span>
          <span style={{ fontSize: '12px' }}>Perfil</span>
        </button>
      </div>
    </div>
  );
}

export { API_BASE };
export default App;

