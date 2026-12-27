import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const googleCallbacks = { current: null };
let initializedClientId = null;

export default function GoogleButton({ onError }) {
  const buttonRef = useRef(null);
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    googleCallbacks.current = { loginWithGoogle, navigate, onError };
  }, [loginWithGoogle, navigate, onError]);

  useEffect(() => {
    if (!clientId) return;
    const initialize = () => {
      if (
        !window.google?.accounts?.id ||
        !buttonRef.current
      ) return;
      if (initializedClientId !== clientId) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async response => {
            try {
              await googleCallbacks.current.loginWithGoogle(response.credential);
              googleCallbacks.current.navigate('/', { replace: true });
            } catch (error) {
              googleCallbacks.current.onError(error.response?.data?.message || 'Google sign-in failed');
            }
          },
        });
        initializedClientId = clientId;
      }
      if (buttonRef.current.dataset.googleRendered !== clientId) {
        window.google.accounts.id.renderButton(buttonRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          width: Math.min(400, buttonRef.current.clientWidth || 360),
          text: 'continue_with',
        });
        buttonRef.current.dataset.googleRendered = clientId;
      }
    };

    if (window.google?.accounts?.id) {
      initialize();
      return;
    }
    const script = document.querySelector('script[data-google-identity]');
    if (script) {
      script.addEventListener('load', initialize, { once: true });
      return;
    }
    const newScript = document.createElement('script');
    newScript.src = 'https://accounts.google.com/gsi/client';
    newScript.async = true;
    newScript.defer = true;
    newScript.dataset.googleIdentity = 'true';
    newScript.onload = initialize;
    document.head.appendChild(newScript);
  }, [clientId]);

  return (
    <div>
      {clientId ? (
        <div className="google-button" ref={buttonRef} />
      ) : (
        <div className="google-disabled">Google sign-in is not configured</div>
      )}
    </div>
  );
}
