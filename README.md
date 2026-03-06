# 🚕 MotoTaxi - WebApp Pasajero

Aplicación web para pasajeros del servicio de Mototaxi. Permite solicitar viajes, ver historial, gestionar perfil y realizar pagos.

## 📋 Requisitos

- Node.js 18+
- npm 9+

## 🚀 Instalación

```bash
# Instalar dependencias
npm install

# Iniciar en desarrollo
npm run dev

# Build producción
npm run build

# Preview producción
npm run preview
```

## ⚙️ Configuración

### Variables de Entorno

Crea un archivo `.env` basado en `.env.example`:

```env
VITE_API_BASE=http://tu-servidor:3000
```

## 🛠️ Tecnologías

- **Frontend:** React 18 + Vite
- **UI Framework:** OnsenUI + React-OnsenUI
- **Mapas:** Leaflet + React-Leaflet
- **Tiempo Real:** Socket.io-client
- **Routing:** React Router DOM

## 📱 Funcionalidades

- ✅ Login con WhatsApp (Evolution API)
- ✅ Solicitar viaje con selección en mapa
- ✅ Geolocalización GPS
- ✅ Destinos rápidos
- ✅ Método de pago (efectivo/QR)
- ✅ Historial de viajes
- ✅ Reseñas de pilotos
- ✅ Perfil de usuario
- ✅ Notificaciones en tiempo real (Socket.io)

## 📂 Estructura

```
src/
├── App.jsx              # Componente principal
├── main.jsx             # Entry point
├── index.css            # Estilos globales
└── pages/
    ├── LoginPage.jsx    # Login de usuario
    ├── HomePage.jsx     # Página principal (solicitar viaje)
    ├── HistoryPage.jsx # Historial de viajes
    └── ProfilePage.jsx  # Perfil de usuario
```

## 🔌 API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/admin/api/auth/login-whatsapp` | Login/registro con WhatsApp |
| POST | `/admin/api/viajes/solicitar` | Solicitar viaje |
| POST | `/admin/api/viajes/:id/confirmar` | Confirmar viaje |
| POST | `/admin/api/viajes/:id/cancelar` | Cancelar viaje |
| GET | `/admin/api/pasajero/:id/viajes` | Historial de viajes |
| POST | `/admin/api/resenas` | Crear reseña |

## 👤 Credenciales Demo

El modo demo se activa automáticamente cuando el backend no está disponible.

## 📄 Licencia

ISC
