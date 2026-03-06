import React, { useState, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import io from 'socket.io-client';

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle location selection on map
function LocationSelector({ onLocationSelect, type }) {
  const [position, setPosition] = useState(null);
  
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      onLocationSelect(type, e.latlng.lat, e.latlng.lng);
    },
  });

  return position ? <Marker position={position} /> : null;
}

// API Base URL
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

function HomePage({ user, origin, destination, setOrigin, setDestination, paymentMethod, setPaymentMethod, tripStatus, setTripStatus, currentTrip, setCurrentTrip }) {
  const [error, setError] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerData, setOfferData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const mapRef = useRef(null);
  const socketRef = useRef(null);

  // Initialize Socket.io connection
  useEffect(() => {
    if (!user?.id) return;

    // Connect to Socket.io server
    socketRef.current = io(API_BASE, {
      transports: ['websocket', 'polling']
    });

    // Join passenger room
    socketRef.current.emit('join_room', { pasajero_id: user.id });

    // Listen for trip events
    socketRef.current.on('viaje_aceptado', (data) => {
      console.log('Viaje aceptado:', data);
      if (currentTrip && data.viaje_id === currentTrip.id) {
        setCurrentTrip({ ...currentTrip, piloto: data.piloto });
        setTripStatus('aceptado');
      }
    });

    socketRef.current.on('ubicacion_piloto', (data) => {
      console.log('Ubicación piloto:', data);
      // Update map marker position for driver location
    });

    socketRef.current.on('viaje_iniciado', (data) => {
      console.log('Viaje iniciado:', data);
      if (currentTrip && data.viaje_id === currentTrip.id) {
        setTripStatus('iniciado');
      }
    });

    socketRef.current.on('viaje_completado', (data) => {
      console.log('Viaje completado:', data);
      if (currentTrip && data.viaje_id === currentTrip.id) {
        setTripStatus('completado');
        setCurrentTrip(null);
        setOrigin(null);
        setDestination(null);
      }
    });

    socketRef.current.on('viaje_cancelado', (data) => {
      console.log('Viaje cancelado:', data);
      if (currentTrip && data.viaje_id === currentTrip.id) {
        setTripStatus('cancelado');
        setError(data.motivo || 'El viaje fue cancelado');
        setCurrentTrip(null);
      }
    });

    socketRef.current.on('sin_choferes', (data) => {
      console.log('Sin choferes:', data);
      setError(data.mensaje || 'No hay choferes disponibles');
      setTripStatus(null);
    });

    socketRef.current.on('oferta_aceptada', (data) => {
      console.log('Oferta recibida:', data);
      if (currentTrip && data.viaje_id === currentTrip.id) {
        setOfferData(data);
        setShowOfferModal(true);
      }
    });

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user?.id]);

  // Default location (Trinidad, Beni, Bolivia)
  const defaultPosition = [-14.8333, -64.9000];

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      // Request GPS permission
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setOrigin({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          if (mapRef.current) {
            mapRef.current.setView([position.coords.latitude, position.coords.longitude], 15);
          }
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setError('Por favor permite el acceso a tu ubicación en los ajustes del navegador');
          } else {
            setError('No se pudo obtener tu ubicación');
          }
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setError('Tu navegador no soporta geolocalización');
    }
  };

  const requestTrip = async () => {
    if (!origin || !destination) {
      setError('Selecciona origen y destino en el mapa');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/admin/api/viajes/solicitar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pasajero_id: user.id,
          origen_lat: origin.lat,
          origen_lng: origin.lng,
          destino_lat: destination.lat,
          destino_lng: destination.lng,
          metodo_pago: paymentMethod
        })
      });

      const data = await response.json();
      if (data.success) {
        setCurrentTrip(data.data);
        setTripStatus('buscando');
      } else {
        setError(data.message);
      }
    } catch (err) {
      // Demo mode - simulate trip when backend is not available
      setCurrentTrip({
        id: Date.now(),
        origen_direccion: 'Ubicación seleccionada',
        destino_direccion: 'Destino seleccionado',
        precio_referencial: 15.00,
        distancia: 1.5,
        estado: 'buscando'
      });
      setTripStatus('buscando');
    } finally {
      setIsLoading(false);
    }
  };

  const confirmTrip = async () => {
    if (!currentTrip) return;
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/admin/api/viajes/${currentTrip.id}/confirmar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pasajero_id: user.id })
      });

      const data = await response.json();
      if (data.success) {
        setTripStatus('aceptado');
        setShowOfferModal(false);
      } else {
        setError(data.message);
      }
    } catch (err) {
      // Demo mode
      setTripStatus('aceptado');
      setShowOfferModal(false);
    } finally {
      setIsLoading(false);
    }
  };

  const cancelTrip = async () => {
    if (!currentTrip) return;
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/admin/api/viajes/${currentTrip.id}/cancelar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pasajero_id: user.id })
      });

      const data = await response.json();
      if (data.success) {
        setTripStatus('cancelado');
        setCurrentTrip(null);
        setOrigin(null);
        setDestination(null);
      } else {
        setError(data.message);
      }
    } catch (err) {
      // Demo mode
      setTripStatus('cancelado');
      setCurrentTrip(null);
      setOrigin(null);
      setDestination(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      
      {/* BIG REQUEST BUTTON - Always Visible */}
      <div style={{
        backgroundColor: '#4CAF50',
        padding: '20px',
        textAlign: 'center',
        color: 'white',
        cursor: 'pointer',
        boxShadow: '0 4px 10px rgba(76, 175, 80, 0.4)'
      }}
      onClick={() => setShowMap(!showMap)}
      >
        <div style={{ fontSize: '28px', fontWeight: 'bold' }}>
          🚗 {showMap ? 'OCULTAR MAPA' : 'SOLICITAR VIAJE'}
        </div>
        <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '5px' }}>
          {showMap ? 'Toca aquí para ver el formulario' : 'Toca aquí para seleccionar ruta'}
        </div>
      </div>

      {/* Collapsible Map */}
      {showMap && (
        <div style={{ height: '200px', width: '100%' }}>
          <MapContainer 
            center={defaultPosition} 
            zoom={13} 
            style={{ height: '100%', width: '100%' }}
            ref={mapRef}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {origin && <Marker position={[origin.lat, origin.lng]} />}
            {destination && <Marker position={[destination.lat, destination.lng]} />}
            <LocationSelector 
              onLocationSelect={(type, lat, lng) => {
                if (type === 'origin') setOrigin({ lat, lng });
                else setDestination({ lat, lng });
              }} 
              type={origin ? 'destination' : 'origin'}
            />
          </MapContainer>
        </div>
      )}

      {/* Main Content Area */}
      <div style={{ flex: 1, overflow: 'auto', padding: '15px', backgroundColor: '#f5f5f5' }}>
        
        {/* Location Cards */}
        <div style={{ backgroundColor: 'white', borderRadius: '15px', padding: '15px', marginBottom: '15px' }}>
          <div style={{ marginBottom: '12px' }}>
            <strong>🟢 Origen:</strong>
            {origin ? (
              <div style={{ backgroundColor: '#E8F5E9', padding: '10px', borderRadius: '8px', marginTop: '5px', display: 'flex', justifyContent: 'space-between' }}>
                <span>{origin.lat.toFixed(4)}, {origin.lng.toFixed(4)}</span>
                <button onClick={() => setOrigin(null)} style={{border:'none',background:'transparent',cursor:'pointer'}}>✕</button>
              </div>
            ) : (
              <button onClick={getCurrentLocation} style={{width:'100%',padding:'12px',border:'2px dashed #4CAF50',borderRadius:'8px',background:'transparent',color:'#4CAF50',cursor:'pointer',marginTop:'5px'}}>
                📍 Mi ubicación
              </button>
            )}
          </div>
          
          <div style={{ marginBottom: '12px' }}>
            <strong>🔴 Destino:</strong>
            {destination ? (
              <div style={{ backgroundColor: '#FFEBEE', padding: '10px', borderRadius: '8px', marginTop: '5px', display: 'flex', justifyContent: 'space-between' }}>
                <span>{destination.lat.toFixed(4)}, {destination.lng.toFixed(4)}</span>
                <button onClick={() => setDestination(null)} style={{border:'none',background:'transparent',cursor:'pointer'}}>✕</button>
              </div>
            ) : (
              <div style={{padding:'12px',border:'2px dashed #f44336',borderRadius:'8px',background:'transparent',color:'#f44336',marginTop:'5px',textAlign:'center',fontSize:'13px'}}>
                {showMap ? 'Toca el mapa' : 'Activa el mapa'}
              </div>
            )}
          </div>

          {/* Quick destinations */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button onClick={() => setDestination({lat:-14.8333,lng:-64.9000})} style={{padding:'6px 12px',border:'1px solid #ddd',borderRadius:'15px',background:'white',cursor:'pointer',fontSize:'11px'}}>🏪 Centro</button>
            <button onClick={() => setDestination({lat:-14.8280,lng:-64.8950})} style={{padding:'6px 12px',border:'1px solid #ddd',borderRadius:'15px',background:'white',cursor:'pointer',fontSize:'11px'}}>🏥 Hospital</button>
            <button onClick={() => setDestination({lat:-14.8350,lng:-64.9080})} style={{padding:'6px 12px',border:'1px solid #ddd',borderRadius:'15px',background:'white',cursor:'pointer',fontSize:'11px'}}>🛒 Mercado</button>
          </div>
        </div>

        {/* Payment Method */}
        <div style={{ backgroundColor: 'white', borderRadius: '15px', padding: '15px', marginBottom: '15px' }}>
          <strong>💰 Método de Pago</strong>
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button onClick={() => setPaymentMethod('efectivo')} style={{ flex:1, padding:'12px', border: paymentMethod==='efectivo'?'2px solid #4CAF50':'2px solid #ddd', borderRadius:'10px', backgroundColor: paymentMethod==='efectivo'?'#E8F5E9':'white', cursor:'pointer' }}>
              💵 Efectivo
            </button>
            <button onClick={() => setPaymentMethod('qr')} style={{ flex:1, padding:'12px', border: paymentMethod==='qr'?'2px solid #4CAF50':'2px solid #ddd', borderRadius:'10px', backgroundColor: paymentMethod==='qr'?'#E8F5E9':'white', cursor:'pointer' }}>
              📱 QR
            </button>
          </div>
        </div>

        {/* Error */}
        {error && <div style={{ backgroundColor:'#FFEBEE', color:'#c62828', padding:'12px', borderRadius:'10px', marginBottom:'15px', textAlign:'center' }}>{error}</div>}

        {/* Trip Status */}
        {currentTrip && (
          <div style={{ backgroundColor:'#E8F5E9', borderRadius:'15px', padding:'15px', marginBottom:'15px', textAlign:'center' }}>
            <div style={{ fontSize:'24px' }}>{tripStatus==='buscando'?'🔍':'✅'}</div>
            <strong>{tripStatus==='buscando'?'Buscando chofer...':'Chofer encontrado!'}</strong>
            <div>Precio: <strong>Bs. {currentTrip.precio_referencial}</strong></div>
          </div>
        )}

        {/* Active Trip Actions */}
        {currentTrip && tripStatus === 'buscando' && (
          <button onClick={cancelTrip} disabled={isLoading} style={{ width:'100%', padding:'16px', backgroundColor:'#f44336', color:'white', border:'none', borderRadius:'15px', fontSize:'16px', fontWeight:'bold', cursor: isLoading?'not-allowed':'pointer', marginBottom:'10px' }}>
            ❌ CANCELAR SOLICITUD
          </button>
        )}

        {/* Request Button */}
        {!currentTrip && (
          <button onClick={requestTrip} disabled={!origin||!destination || isLoading} style={{ width:'100%', padding:'16px', backgroundColor: (!origin||!destination)?'#ccc':'#4CAF50', color:'white', border:'none', borderRadius:'15px', fontSize:'16px', fontWeight:'bold', cursor: (!origin||!destination||isLoading)?'not-allowed':'pointer' }}>
            {isLoading ? '⏳ ENVIANDO...' : '🚗 CONFIRMAR SOLICITUD'}
          </button>
        )}

        {/* Offer Modal */}
        {showOfferModal && offerData && (
          <div style={{ position:'fixed', top:0, left:0, right:0, bottom:0, backgroundColor:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
            <div style={{ backgroundColor:'white', borderRadius:'15px', padding:'20px', margin:'20px', maxWidth:'300px', width:'100%' }}>
              <h3 style={{ marginTop:0 }}>🎉 Oferta Recibida</h3>
              <div style={{ textAlign:'center', margin:'20px 0' }}>
                <div style={{ fontSize:'48px' }}>🏍️</div>
                <p><strong>Chofer:</strong> {offerData.piloto?.nombre}</p>
                <p><strong>Teléfono:</strong> {offerData.piloto?.telefono}</p>
                <p><strong>Placa:</strong> {offerData.piloto?.placa}</p>
                <p><strong>Precio:</strong> Bs. {offerData.precio}</p>
              </div>
              <div style={{ display:'flex', gap:'10px' }}>
                <button onClick={() => setShowOfferModal(false)} style={{ flex:1, padding:'12px', backgroundColor:'#ccc', border:'none', borderRadius:'8px', cursor:'pointer' }}>
                  Cancelar
                </button>
                <button onClick={confirmTrip} disabled={isLoading} style={{ flex:1, padding:'12px', backgroundColor:'#4CAF50', color:'white', border:'none', borderRadius:'8px', cursor: isLoading?'not-allowed':'pointer' }}>
                  Aceptar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
