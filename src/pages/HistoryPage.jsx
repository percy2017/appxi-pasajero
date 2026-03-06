import React, { useState, useEffect } from 'react';

function HistoryPage({ user }) {
  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewData, setReviewData] = useState({ calificacion: 5, comentario: '' });

  useEffect(() => {
    fetchTrips();
  }, [user.id]);

  const fetchTrips = async () => {
    setIsLoading(true);
    // Demo data
    setTrips([
      {
        id: 1,
        origen_direccion: 'Av. Montenegro, La Paz',
        destino_direccion: 'C. Campos, La Paz',
        precio: 25.00,
        estado: 'completado',
        fecha_solicitud: '2026-03-05T12:00:00.000Z',
        piloto: { nombre: 'Carlos López' },
        piloto_id: 2
      },
      {
        id: 2,
        origen_direccion: 'Plaza Principal, La Paz',
        destino_direccion: 'Mall, La Paz',
        precio: 15.00,
        estado: 'completado',
        fecha_solicitud: '2026-03-04T15:30:00.000Z',
        piloto: { nombre: 'Juan Pérez' },
        piloto_id: 3
      }
    ]);
    setIsLoading(false);
  };

  const submitReview = async () => {
    alert('¡Gracias por tu reseña!');
    setShowReviewModal(false);
    setReviewData({ calificacion: 5, comentario: '' });
  };

  const getStatusBadge = (estado) => {
    const statusMap = {
      pendiente: { text: 'Pendiente', class: 'status-buscando' },
      aceptado: { text: 'Aceptado', class: 'status-aceptado' },
      iniciado: { text: 'En curso', class: 'status-iniciado' },
      completado: { text: 'Completado', class: 'status-completado' },
      cancelado: { text: 'Cancelado', class: 'status-cancelado' }
    };
    return statusMap[estado] || { text: estado, class: '' };
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '15px', backgroundColor: '#f5f5f5' }}>
      <h2 style={{ marginBottom: '20px' }}>📋 Historial de Viajes</h2>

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

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <p>Cargando...</p>
        </div>
      ) : trips.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '30px', backgroundColor: 'white', borderRadius: '10px' }}>
          <span style={{ fontSize: '48px' }}>🚗</span>
          <p style={{ color: '#666' }}>No tienes viajes aún</p>
        </div>
      ) : (
        <div>
          {trips.map((trip) => {
            const status = getStatusBadge(trip.estado);
            return (
              <div key={trip.id} style={{ 
                backgroundColor: 'white', 
                borderRadius: '10px', 
                padding: '15px', 
                marginBottom: '15px' 
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      borderRadius: '15px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      backgroundColor: status.class === 'status-completado' ? '#F5F5F5' : status.class === 'status-buscando' ? '#FFF3E0' : '#E3F2FD',
                      color: status.class === 'status-completado' ? '#666' : status.class === 'status-buscando' ? '#FF9800' : '#2196F3'
                    }}>
                      {status.text}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#4CAF50' }}>
                      Bs. {trip.precio}
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                    <span style={{ color: '#4CAF50' }}>📍</span>
                    <span>{trip.origen_direccion}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ color: '#f44336' }}>🏁</span>
                    <span>{trip.destino_direccion}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #eee' }}>
                  <div>
                    <small style={{ color: '#999' }}>{formatDate(trip.fecha_solicitud)}</small>
                    {trip.piloto && (
                      <p style={{ margin: '5px 0', fontSize: '14px' }}>
                        🚗 {trip.piloto.nombre}
                      </p>
                    )}
                  </div>

                  {trip.estado === 'completado' && (
                    <button
                      onClick={() => {
                        setSelectedTrip(trip);
                        setShowReviewModal(true);
                      }}
                      style={{
                        padding: '8px 15px',
                        backgroundColor: 'transparent',
                        border: '1px solid #4CAF50',
                        color: '#4CAF50',
                        borderRadius: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      ⭐ Reseñar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default HistoryPage;
