
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import {getConsentState, setConsentState, initTrackingScriptsIfConfigured} from './lib/analytics';
import App from './App.tsx';
import './index.css';

const oldKey = 'amrodent-cookie-consent-v1';
try {
  const old = localStorage.getItem(oldKey);
  // Resolve conflicting legacy choices conservatively and migrate only once.
  if (old === 'rejected') setConsentState('denied');
  else if (old === 'accepted' && getConsentState() === 'unset') setConsentState('granted');
  if (old !== null) localStorage.removeItem(oldKey);
} catch { /* unavailable storage: leave analytics disabled */ }

function CookieConsent() {
  const [visible, setVisible] = useState(
    getConsentState() === 'unset'
  );

  function choose(accepted: boolean) {
    setConsentState(accepted ? 'granted' : 'denied');
    setVisible(false);
  }

  return (
    <>
      <button
        onClick={() => setVisible(true)}
        style={{
          position: 'fixed',
          bottom: 12,
          left: 12,
          zIndex: 9998,
          background: '#161412',
          color: '#F5F0E8',
          padding: '8px 12px',
          borderRadius: 8,
          fontSize: 12,
          cursor: 'pointer'
        }}
      >
        הגדרות פרטיות
      </button>

      <style>{`@media (max-width: 767px) { .amro-cookie-panel { padding: 12px !important; bottom: 64px !important; left: 8px !important; right: 8px !important; box-shadow: 0 2px 8px #0002 !important; } .amro-cookie-title { font-size: 16px !important; margin-bottom: 4px !important; } .amro-cookie-description { font-size: 12px !important; line-height: 1.45 !important; margin-bottom: 8px !important; } .amro-cookie-panel button { padding: 8px !important; font-size: 13px; } }`}</style>
      {visible && (
        <section
          dir="rtl"
          role="region"
          aria-label="הגדרות פרטיות ועוגיות"
          className="amro-cookie-panel"
          style={{
            position: 'fixed',
            bottom: 20,
            left: 16,
            right: 16,
            maxWidth: 480,
            margin: 'auto',
            zIndex: 9999,
            background: '#F5F0E8',
            color: '#161412',
            padding: 24,
            border: '1px solid #A6532F',
            borderRadius: 16,
            boxShadow: '0 8px 40px rgba(0,0,0,.18)',
            fontFamily: 'Heebo, sans-serif'
          }}
        >
          <h2 className="amro-cookie-title" style={{
            fontSize: 22,
            fontWeight: 700,
            marginBottom: 12
          }}>
            הגדרות פרטיות ועוגיות
          </h2>

          <p className="amro-cookie-description" style={{
            fontSize: 14,
            lineHeight: 1.8,
            marginBottom: 20
          }}>
            אתר AmroDent משתמש בעוגיות חיוניות
            לתפעול האתר. בכפוף להסכמתכם, נשתמש
            גם בעוגיות למדידת ביצועים ולשיפור
            חוויית המשתמש. ניתן לשנות את הבחירה
            בכל עת.
          </p>

          <button
            onClick={() => choose(true)}
            style={{
              width: '100%',
              background: '#A6532F',
              color: '#FFFFFF',
              padding: 12,
              borderRadius: 8,
              marginBottom: 10,
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            אישור עוגיות מדידה
          </button>

          <button
            onClick={() => choose(false)}
            style={{
              width: '100%',
              background: 'transparent',
              border: '1px solid #A6532F',
              padding: 12,
              borderRadius: 8,
              cursor: 'pointer'
            }}
          >
            עוגיות חיוניות בלבד
          </button>
        </section>
      )}
    </>
  );
}

initTrackingScriptsIfConfigured();

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <CookieConsent />
  </>
);
