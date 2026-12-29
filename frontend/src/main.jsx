import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import PageView from './PageView.jsx';
import JournalView from './JournalView.jsx';
import SiteLayout from './SiteLayout.jsx';
import './styles.css';

const path = window.location.pathname;
const pageMatch = path.match(/^\/pages\/([^/]+)\/?$/);
const journalMatch = path.match(/^\/journal(?:\/([^/]+))?\/?$/);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteLayout>
      {journalMatch ? <JournalView slug={journalMatch[1]} />
        : pageMatch ? <PageView slug={pageMatch[1]} />
        : <App />}
    </SiteLayout>
  </React.StrictMode>
);