import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import PageView from './PageView.jsx';
import JournalView from './JournalView.jsx';
import SiteLayout from './SiteLayout.jsx';
import './styles.css';
import ArtworkView from './ArtworkView.jsx';

const path = window.location.pathname;
const pageMatch = path.match(/^\/pages\/([^/]+)\/?$/);
const journalMatch = path.match(/^\/journal(?:\/([^/]+))?\/?$/);
const artworkMatch = path.match(/^\/artwork\/([^/]+)\/?$/);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteLayout>
     {artworkMatch ? <ArtworkView slug={artworkMatch[1]} />
  : journalMatch ? <JournalView slug={journalMatch[1]} />
  : pageMatch ? <PageView slug={pageMatch[1]} />
  : <App />}
    </SiteLayout>
  </React.StrictMode>
);