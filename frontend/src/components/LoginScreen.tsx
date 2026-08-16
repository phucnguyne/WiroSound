import { GoogleLogin } from '@react-oauth/google';
import { useAuthStore } from '../store/useAuthStore';

export default function LoginScreen() {
  const loginSuccess = useAuthStore((s) => s.loginSuccess);

  return (
    <div className="login-screen" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      backgroundColor: '#0a0a0a',
      color: '#fff',
      fontFamily: '"Inter", sans-serif'
    }}>
      <div className="login-card" style={{
        backgroundColor: '#181818',
        padding: '40px',
        borderRadius: '16px',
        textAlign: 'center',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '24px',
        maxWidth: '400px',
        width: '100%'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #1db954, #1ed760)',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '8px'
        }}>
          {/* Generic Music Icon */}
          <svg viewBox="0 0 24 24" fill="#000" style={{ width: '32px', height: '32px' }}>
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
        </div>

        <h1 className="login-title" style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>Music Clone</h1>
        <p className="login-sub" style={{ color: '#b3b3b3', margin: 0, fontSize: '15px' }}>
          Connect with Google to start streaming your favorite tracks
        </p>

        <div style={{ marginTop: '16px' }}>
          <GoogleLogin
            onSuccess={(credentialResponse) => {
              if (credentialResponse.credential) {
                loginSuccess(credentialResponse.credential);
              }
            }}
            onError={() => {
              console.error('Login Failed');
            }}
            useOneTap
            theme="filled_black"
            shape="pill"
          />
        </div>

        <p className="login-note" style={{ fontSize: '12px', color: '#888', marginTop: '16px' }}>
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
