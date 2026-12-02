// main.jsx
// Punto de entrada del frontend React. ES Modules (JSX).

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { activarResplandorPuntero } from './utils/resplandorPuntero';
import './styles/estilos.css';

activarResplandorPuntero();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
