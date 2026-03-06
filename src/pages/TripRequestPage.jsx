import React, { useState, useEffect, useRef } from 'react';
import { Page, Button, Card, Input, Select, Radio, RadioGroup } from 'react-onsenui';
import { API_BASE } from '../App';
import io from 'socket.io-client';

function TripRequestPage({ user }) {
  const [tripStatus, setTripStatus] = useState(null);
  const [origin, setOrigin] = useState({ lat: '', lng: '' });
  const [destination, setDestination] = useState({ lat: '', lng: '' });
  const [paymentMethod, setPaymentMethod] = useState('efectivo');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentTrip, setCurrentTrip] = useState(null);
  const socketRef = useRef(null);

  // Initialize Socket.io connection
  useEffect(() => {
    socketRef.current = io(API_BASE);

    // Join passenger room
    socketRef.current.emit('join_room', { pasajero_id: user.id });

    // Listen for trip events
    socketRef.current.on('viaje_aceptado', (data) => {
      console.log('Viaje aceptado:', data);
      setTripStatus('aceptado');
      setCurrentTrip({ ...currentTrip, piloto: data.piloto });
    });

    socketRef.current.on('ubicacion_piloto', (data) => {
      console.log('Ubicación piloto:', data);
      // Update map marker position
    });

    socketRef.current.on('viaje_iniciado', () => {
      console.log('Viaje iniciado');
      setTripStatus('iniciado');
    });

    socketRef.current.on('viaje_completado', (data) => {
      console.log('Viaje completado:', data);
      setTripStatus('completado');
    });

    socketRef.current.on('viaje_cancelado', (data) => {
      console.log('Viaje cancelado:', data);
      setTripStatus('cancelado');
      setError(data.motivo || 'El viaje fue cancelado');
    });

    socketRef.current.on('sin_choferes', (data) => {
      console.log('Sin choferes:', data);
      setError(data.mensaje || 'No hay choferes disponibles');
    });

    socketRef.current.on('oferta_aceptada', (data) => {
      console.log('Oferta recibida:', data);
      // Show offer to passenger
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user.id]);

  const requestTrip = async () => {
    if (!origin.lat || !origin.lng || !destination.lat || !destination.lng) {
      setError('Por favor selecciona origen y destino en el mapa');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/admin/api/viajes/solicitar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          pasajero_id: user.id,
          origen_lat: parseFloat(origin.lat),
          origen_lng: parseFloat(origin.lng),
          destino_lat: parseFloat(destination.lat),
          destino_lng: parseFloat(destination.lng),
          metodo_pago: paymentMethod
        })
      });

      const data = await response.json();

      if (data.success) {
        setCurrentTrip(data.data);
        setTripStatus('buscando');
      } else {
        setError(data.message || 'Error al solicitar el viaje');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('No se pudo conectar al servidor');
    } finally {
      setIsLoading(false);
    }
  };

  const cancelTrip = async () => {
    if (!currentTrip) return;

    try {
      const response = await fetch(`${API_BASE}/admin/api/viajes/${currentTrip.id}/cancelar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ pasajero_id: user.id })
      });

      const data = await response.json();
      
      if (data.success) {
        setTripStatus('cancelado');
        setCurrentTrip(null);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Error al cancelar el viaje');
    }
  };

  const confirmTrip = async () => {
    if (!currentTrip) return;

    try {
      const response = await fetch(`${API_BASE}/admin/api/viajes/${currentTrip.id}/confirmar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ pasajero_id: user.id })
      });

      const data = await response.json();
      
      if (data.success) {
        setTripStatus('aceptado');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Error al confirmar el viaje');
    }
  };

  return (
    <Page>
      <div style={{ padding: '15px' }}>
        <h2 style={{ marginBottom: '20px' }}>Solicitar Viaje</h2>

        {error && <div className="error-message">{error}</div>}

        {/* Map placeholder */}
        <Card style={{ marginBottom: '15px', padding: '0', overflow: 'hidden' }}>
          <div className="map-container" style={{ height: '300px', position: 'relative' }}>
            <div style={{ textAlign: 'center', color: '#666' }}>
              <span style={{ fontSize: '48px' }}>🗺️</span>
              <p>Mapa en vivo</p>
              <p style={{ fontSize: '12px' }}>
                (Requiere integración con Google Maps o Leaflet)
              </p>
            </div>
            {/* Origin input for demo */}
            <div style={{ position: 'absolute', top: '10px', left: '10px', right: '10px' }}>
              <Input
                placeholder="Latitud origen"
                value={origin.lat}
                onChange={(e) => setOrigin({ ...origin, lat: e.target.value })}
                modifier="material"
                float
              />
              <Input
                placeholder="Longitud origen"
                value={origin.lng}
                onChange={(e) => setOrigin({ ...origin, lng: e.target.value })}
                modifier="material"
                float
                style={{ marginTop: '5px' }}
              />
            </div>
          </div>
        </Card>

        {/* Destination input */}
        <Card style={{ marginBottom: '15px' }}>
          <h4 style={{ marginTop: 0 }}>Destino</h4>
          <Input
            placeholder="Latitud destino"
            value={destination.lat}
            onChange={(e) => setDestination({ ...destination, lat: e.target.value })}
            modifier="material"
            float
          />
          <Input
            placeholder="Longitud destino"
            value={destination.lng}
            onChange={(e) => setDestination({ ...destination, lng: e.target.value })}
            modifier="material"
            float
            style={{ marginTop: '10px' }}
          />
        </Card>

        {/* Payment Method */}
        <Card style={{ marginBottom: '15px' }}>
          <h4 style={{ marginTop: 0, marginBottom: '10px' }}>Método de Pago</h4>
          <RadioGroup
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <label style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <Radio value="efectivo" />
              <span style={{ marginLeft: '10px' }}>💵 Efectivo</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center' }}>
              <Radio value="qr" />
              <span style={{ marginLeft: '10px' }}>📱 QR</span>
            </label>
          </RadioGroup>
        </Card>

        {/* Trip Status */}
        {currentTrip && (
          <Card style={{ marginBottom: '15px', backgroundColor: '#f5f5f5' }}>
            <h4 style={{ marginTop: 0 }}>Estado del Viaje</h4>
            <div style={{ marginBottom: '10px' }}>
              <span className={`status-badge status-${tripStatus}`}>
                {tripStatus === 'buscando' && '🔍 Buscando chofer...'}
                {tripStatus === 'aceptado' && '✅ Viaje aceptado'}
                {tripStatus === 'iniciado' && '🚗 Viaje en curso'}
                {tripStatus === 'completado' && '✅ Viaje completado'}
                {tripStatus === 'cancelado' && '❌ Cancelado'}
              </span>
            </div>
            
            {currentTrip.origen_direccion && (
              <p><strong>Origen:</strong> {currentTrip.origen_direccion}</p>
            )}
            {currentTrip.destino_direccion && (
              <p><strong>Destino:</strong> {currentTrip.destino_direccion}</p>
            )}
            {currentTrip.precio_referencial && (
              <p><strong>Precio:</strong> Bs. {currentTrip.precio_referencial}</p>
            )}
            {currentTrip.distancia && (
              <p><strong>Distancia:</strong> {currentTrip.distancia} km</p>
            )}

            {tripStatus === 'buscando' && (
              <Button onClick={cancelTrip} modifier="outline" style={{ marginTop: '10px' }}>
                Cancelar Viaje
              </Button>
            )}

            {tripStatus === 'aceptado' && currentTrip.piloto && (
              <div style={{ marginTop: '15px', padding: '10px', backgroundColor: 'white', borderRadius: '8px' }}>
                <h5 style={{ margin: '0 0 10px' }}>Chofer Asignado</h5>
                <p style={{ margin: '5px 0' }}><strong>Nombre:</strong> {currentTrip.piloto.nombre}</p>
                <p style={{ margin: '5px 0' }}><strong>Teléfono:</strong> {currentTrip.piloto.telefono}</p>
                <p style={{ margin: '5px 0' }}><strong>Placa:</strong> {currentTrip.piloto.placa}</p>
              </div>
            )}
          </Card>
        )}

        {/* Request Button */}
        {!currentTrip && (
          <Button
            onClick={requestTrip}
            disabled={isLoading}
            modifier="large"
            className="btn-primary"
            style={{ width: '100%' }}
          >
            {isLoading ? 'Solicitando...' : '🚗 Solicitar Viaje'}
          </Button>
        )}
      </div>
    </Page>
  );
}

export default TripRequestPage;
