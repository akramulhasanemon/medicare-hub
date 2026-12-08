import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

const SYNC_URL = 'http://localhost:5000/api/sync';
const SYNC_KEYS = [
  'medicare_registered_users',
  'medicare_doctors',
  'medicare_lab_employees',
  'medicare_accounts_staff',
  'medicare_appointments',
  'medicare_prescriptions',
  'medicare_lab_bookings',
  'medicare_lab_reports',
  'medicare_invoices',
  'medicare_pharmacy_orders',
  'medicare_notifications',
  'medicare_last_test_number'
];

const parseSafe = (val) => {
  try { return JSON.parse(val); } catch { return val; }
};

const pushLocalToSync = () => {
  const payload = {};
  let hasAny = false;
  SYNC_KEYS.forEach((k) => {
    const v = localStorage.getItem(k);
    if (v !== null) {
      payload[k] = v;
      hasAny = true;
    }
  });
  if (!hasAny) return;
  fetch(SYNC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).catch(() => {});
};

const bootstrapAndRender = async () => {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 600);
    const res = await fetch(SYNC_URL, { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const serverData = json?.data || {};
      let shouldPushLocal = false;

      SYNC_KEYS.forEach((k) => {
        const localRaw = localStorage.getItem(k);
        const serverRaw = serverData[k];
        if (serverRaw && !localRaw) {
          localStorage.setItem(k, serverRaw);
        } else if (serverRaw && localRaw) {
          const localParsed = parseSafe(localRaw);
          const serverParsed = parseSafe(serverRaw);
          if (Array.isArray(serverParsed) && Array.isArray(localParsed)) {
            if (serverParsed.length > localParsed.length) {
              localStorage.setItem(k, serverRaw);
            } else if (localParsed.length > serverParsed.length) {
              shouldPushLocal = true;
            }
          }
        } else if (!serverRaw && localRaw) {
          shouldPushLocal = true;
        }
      });

      if (shouldPushLocal) pushLocalToSync();
    }
  } catch {
    // Sync server offline; continue with localStorage
  }

  // Auto-sync any medicare_* updates to shared state server
  const origSetItem = window.localStorage.setItem.bind(window.localStorage);
  let syncTimeout = null;
  window.localStorage.setItem = (key, value) => {
    origSetItem(key, value);
    if (SYNC_KEYS.includes(key)) {
      clearTimeout(syncTimeout);
      syncTimeout = setTimeout(pushLocalToSync, 250);
    }
  };

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
};

bootstrapAndRender();
