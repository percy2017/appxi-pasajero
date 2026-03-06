import React from 'react';

function ProfilePage({ user, onLogout }) {
  const handleLogout = () => {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      onLogout();
    }
  };

  const menuItems = [
    { icon: '🔔', label: 'Notificaciones' },
    { icon: '💳', label: 'Métodos de Pago' },
    { icon: '🔒', label: 'Privacidad' },
    { icon: '❓', label: 'Ayuda' },
    { icon: '📜', label: 'Términos y Condiciones' },
    { icon: 'ℹ️', label: 'Acerca de' }
  ];

  return (
    <div style={{ height: '100%', overflow: 'auto', backgroundColor: '#f5f5f5' }}>
      {/* Profile Header */}
      <div style={{
        backgroundColor: '#4CAF50',
        padding: '30px',
        textAlign: 'center',
        color: 'white'
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: 'white',
          margin: '0 auto 15px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}>
          {user.avatar ? (
            <img src={user.avatar} alt={user.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: '40px' }}>👤</span>
          )}
        </div>
        <h2 style={{ margin: 0 }}>{user.nombre}</h2>
        <p style={{ margin: '5px 0', opacity: 0.9 }}>{user.telefono}</p>
      </div>

      <div style={{ padding: '15px' }}>
        {/* Menu Items */}
        <div style={{ 
          backgroundColor: 'white', 
          borderRadius: '10px', 
          marginBottom: '15px',
          overflow: 'hidden'
        }}>
          {menuItems.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                padding: '15px',
                borderBottom: index < menuItems.length - 1 ? '1px solid #eee' : 'none',
                cursor: 'pointer'
              }}
            >
              <span style={{ fontSize: '20px' }}>{item.icon}</span>
              <span style={{ flex: 1, color: '#333' }}>{item.label}</span>
              <span style={{ color: '#999' }}>›</span>
            </div>
          ))}
        </div>

        {/* App Info */}
        <div style={{ 
          backgroundColor: 'white', 
          borderRadius: '10px', 
          padding: '20px',
          textAlign: 'center',
          marginBottom: '15px'
        }}>
          <p style={{ color: '#666', margin: '5px 0', fontWeight: 'bold' }}>MotoTaxi</p>
          <p style={{ color: '#999', margin: '5px 0', fontSize: '12px' }}>Versión 1.0.0</p>
          <p style={{ color: '#999', margin: '5px 0', fontSize: '12px' }}>
            Hecho con ❤️ para Bolivia
          </p>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          style={{ 
            width: '100%', 
            padding: '15px',
            backgroundColor: '#f44336', 
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          🚪 Cerrar Sesión
        </button>
      </div>
    </div>
  );
}

export default ProfilePage;
