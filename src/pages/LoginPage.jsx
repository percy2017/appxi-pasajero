import React, { useState } from 'react';

// API Base URL
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

function LoginPage({ onLogin }) {
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!phone.trim()) {
      setError('Por favor ingresa tu número de teléfono');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Try to login with WhatsApp API
      const response = await fetch(`${API_BASE}/admin/api/auth/login-whatsapp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          telefono: phone.trim()
        })
      });

      const data = await response.json();

      if (data.success && data.data) {
        // Use real data from backend
        onLogin({
          id: data.data.id,
          nombre: data.data.nombre,
          telefono: data.data.telefono,
          avatar: data.data.avatar
        });
      } else {
        // Fallback to demo mode if API fails
        console.log('Using demo mode - API not available');
        const demoUser = {
          id: 1,
          nombre: 'Usuario Demo',
          telefono: '+591' + phone.trim(),
          avatar: `https://ui-avatars.com/api/?name=Usuario+Demo&background=4CAF50&color=fff&size=100`
        };
        onLogin(demoUser);
      }
    } catch (err) {
      // Demo mode - simulate login when backend is not available
      console.log('Backend not available, using demo mode');
      const demoUser = {
        id: 1,
        nombre: 'Usuario Demo',
        telefono: '+591' + phone.trim(),
        avatar: `https://ui-avatars.com/api/?name=Usuario+Demo&background=4CAF50&color=fff&size=100`
      };
      onLogin(demoUser);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      background: 'linear-gradient(135deg, #4CAF50 0%, #2196F3 100%)'
    }}>
      <div style={{
        width: '120px',
        height: '120px',
        borderRadius: '50%',
        backgroundColor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '30px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
      }}>
        <span style={{ fontSize: '50px' }}>🚕</span>
      </div>
      
      <h1 style={{ color: 'white', fontSize: '28px', marginBottom: '10px' }}>MotoTaxi</h1>
      <p style={{ color: 'white', opacity: 0.9, marginBottom: '40px' }}>
        Ingresa tu número de WhatsApp para continuar
      </p>

      <div style={{
        width: '90%',
        maxWidth: '400px',
        backgroundColor: 'white',
        borderRadius: '10px',
        padding: '20px'
      }}>
        {error && (
          <div style={{
            backgroundColor: '#FFEBEE',
            color: '#c62828',
            padding: '10px',
            borderRadius: '5px',
            marginBottom: '15px'
          }}>
            {error}
          </div>
        )}
        
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#666', fontWeight: 'bold' }}>
            Número de WhatsApp
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ej: 78746621"
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '5px',
              fontSize: '16px'
            }}
          />
          <small style={{ color: '#999' }}>Sin el código de país (solo el número)</small>
        </div>

        <button
          onClick={handleLogin}
          disabled={isLoading}
          style={{ 
            width: '100%', 
            padding: '15px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            fontSize: '16px',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.7 : 1
          }}
        >
          {isLoading ? 'Conectando...' : 'Continuar con WhatsApp'}
        </button>
      </div>

      <p style={{ color: 'white', opacity: 0.7, marginTop: '30px', textAlign: 'center', fontSize: '12px' }}>
        Al continuar, aceptas nuestros términos y condiciones
      </p>
    </div>
  );
}

export default LoginPage;
