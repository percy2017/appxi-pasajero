import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Import OnsenUI styles
import 'onsenui/css/onsenui.css';
import 'onsenui/css/onsen-css-components.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
