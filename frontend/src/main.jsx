import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import PageView from './PageView.jsx';
import './styles.css';

const match = window.location.pathname.match(
  /^\/pages\/([^/]+)\/?$/
);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {match ? <PageView slug={match[1]} /> : <App />}
  </React.StrictMode>
);