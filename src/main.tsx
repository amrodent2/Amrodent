
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import App from './App.tsx';
import './index.css';

const consentKey = 'amrodent-cookie-consent-v1';

const w = window as any;
w.dataLayer = w.dataLayer || [];

function gtag(...args: any[]) {
  w.dataLayer.push(arguments);
}

function updateConsent(accepted: boolean) {
  gtag('consent', 'update', {
    analytics_storage: accepted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  if (accepted) {
    w.dataLayer.push({
      event: 'amrodent_analytics_consent'
    });
  }
}

function CookieConsent() {
  const [visible, setVisible] = useState(
    !localStorage.getItem(consentKey)
  );

  function choose(accepted: boolean) {
    localStorage.setItem(
      consentKey,
      accepted ? 'accepted' : 'rejected'
    );
    updateConsent(accepted);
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

      {visible && (
        <section
          dir="rtl"
          role="region"
          aria-label="הגדרות פרטיות ועוגיות"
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
          <h2 style={{
            fontSize: 22,
            fontWeight: 700,
            marginBottom: 12
          }}>
            הגדרות פרטיות ועוגיות
          </h2>

          <p style={{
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

updateConsent(
  localStorage.getItem(consentKey) === 'accepted'
);

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <CookieConsent />
  </>
);
