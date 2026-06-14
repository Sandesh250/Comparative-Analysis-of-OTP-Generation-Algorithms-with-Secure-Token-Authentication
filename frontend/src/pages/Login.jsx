import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../utils/api';
import OTPTimer from '../components/OTPTimer';
import BorderGlow from '../components/BorderGlow';
import DotGrid from '../components/DotGrid';
import TargetCursor from '../components/TargetCursor';

/**
 * Login — Step 1: Username + Password
 * Design: RVCE SecureGuard UI
 * Uses 100% inline styles — no Tailwind/global CSS conflicts.
 */

const S = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(145deg, #f5f7ff 0%, #eef2ff 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Inter', sans-serif",
    padding: '24px',
    position: 'relative',
    overflow: 'hidden',
  },
  card: {
    width: '100%',
    padding: '44px 40px 36px',
    boxSizing: 'border-box',
  },
  header: {
    textAlign: 'center',
    marginBottom: 32,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #e8eeff 0%, #d4dbff 100%)',
    border: '1px solid #c2c6d6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px',
    fontSize: 28,
  },
  title: {
    fontFamily: "'Geist', 'Inter', sans-serif",
    fontWeight: 700,
    fontSize: 22,
    color: '#191b23',
    margin: '0 0 6px',
    letterSpacing: '-0.01em',
  },
  subtitle: {
    fontSize: 13,
    color: '#424754',
    margin: 0,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 7,
  },
  label: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: '#424754',
  },
  forgotLink: {
    fontSize: 12,
    color: '#0058be',
    textDecoration: 'none',
    fontWeight: 500,
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    padding: 0,
  },
  inputWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: 14,
    fontSize: 15,
    color: '#727785',
    pointerEvents: 'none',
    lineHeight: 1,
  },
  input: {
    width: '100%',
    padding: '11px 14px 11px 38px',
    fontSize: 14,
    fontFamily: "'Inter', sans-serif",
    color: '#191b23',
    background: '#f9f9ff',
    border: '1.5px solid #c2c6d6',
    borderRadius: 10,
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color .2s, box-shadow .2s',
  },
  checkRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
    cursor: 'pointer',
  },
  checkbox: {
    width: 16,
    height: 16,
    accentColor: '#0058be',
    cursor: 'pointer',
    flexShrink: 0,
  },
  checkLabel: {
    fontSize: 13,
    color: '#424754',
    cursor: 'pointer',
    userSelect: 'none',
  },
  submitBtn: {
    width: '100%',
    padding: '13px 24px',
    background: 'linear-gradient(135deg, #0058be 0%, #4648d4 100%)',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    fontFamily: "'Inter', sans-serif",
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    transition: 'transform .2s, box-shadow .2s, opacity .2s',
    letterSpacing: '0.01em',
  },
  divider: {
    textAlign: 'center',
    margin: '20px 0 8px',
  },
  dividerText: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: '#9ba1b0',
  },
  registerRow: {
    textAlign: 'center',
    fontSize: 13,
    color: '#424754',
    marginTop: 4,
  },
  registerLink: {
    color: '#0058be',
    fontWeight: 700,
    textDecoration: 'none',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    padding: 0,
    fontSize: 13,
    fontFamily: "'Inter', sans-serif",
  },
  errorBox: {
    background: '#fff1f1',
    border: '1px solid #fca5a5',
    borderRadius: 8,
    padding: '10px 14px',
    marginBottom: 16,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    fontSize: 13,
    color: '#991b1b',
    margin: 0,
    lineHeight: 1.5,
  },
  footer: {
    marginTop: 28,
    textAlign: 'center',
    fontSize: 11,
    color: '#9ba1b0',
    letterSpacing: '0.02em',
  },
  // Lockout
  lockPage: {
    minHeight: '100vh',
    background: 'linear-gradient(145deg, #f5f7ff 0%, #eef2ff 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Inter', sans-serif",
    padding: '24px',
    position: 'relative',
    overflow: 'hidden',
  },
  lockCard: {
    width: '100%',
    padding: '44px 40px',
    boxSizing: 'border-box',
    textAlign: 'center',
  },
};

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [remember, setRemember] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  // Rate limiting
  const [locked, setLocked] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(0);

  useEffect(() => {
    if (!locked || lockSeconds <= 0) return;
    const t = setInterval(() => {
      setLockSeconds(p => { if (p <= 1) { setLocked(false); return 0; } return p - 1; });
    }, 1000);
    return () => clearInterval(t);
  }, [locked, lockSeconds]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter your username and password.');
      return;
    }
    setLoading(true);
    const res = await loginUser(username.trim(), password);
    setLoading(false);
    if (res.success) {
      onLoginSuccess(res.data.user_id, res.data.phone_number);
      navigate('/otp');
    } else {
      if (res.data?.locked) { setLocked(true); setLockSeconds(res.data.locked_seconds); }
      setError(res.message || 'Login failed. Please try again.');
    }
  };

  const inputStyle = (field) => ({
    ...S.input,
    borderColor: focusedField === field ? '#0058be' : '#c2c6d6',
    boxShadow: focusedField === field ? '0 0 0 3px rgba(0,88,190,.12)' : 'none',
  });

  return (
    <>
      <TargetCursor targetSelector=".cursor-target" spinDuration={2} hideDefaultCursor={true} parallaxOn={true} />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" />
      
      {locked ? (
        <div style={S.lockPage}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
            <DotGrid
              dotSize={6}
              gap={24}
              baseColor="#cbd5e1"
              activeColor="#ba1a1a"
              proximity={140}
              shockRadius={220}
              shockStrength={4}
            />
          </div>
          <div style={{ width: '100%', maxWidth: 380, position: 'relative', zIndex: 1 }}>
            <BorderGlow
              edgeSensitivity={35}
              glowColor="0 90 40"
              backgroundColor="#ffffff"
              borderRadius={20}
              glowRadius={35}
              glowIntensity={0.8}
              colors={['#ba1a1a', '#f59e0b', '#dc2626']}
            >
              <div style={S.lockCard}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
                <h2 style={{ fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700, fontSize: 22, color: '#ba1a1a', margin: '0 0 10px' }}>
                  Account Temporarily Locked
                </h2>
                <p style={{ fontSize: 14, color: '#424754', margin: '0 0 24px', lineHeight: 1.6 }}>
                  Too many failed attempts. Please wait before trying again.
                </p>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'center' }} className="cursor-target">
                  <OTPTimer seconds={lockSeconds} maxSeconds={lockSeconds} onExpire={() => { setLocked(false); setLockSeconds(0); }} />
                </div>
                <p style={{ fontSize: 22, fontFamily: 'monospace', fontWeight: 700, color: '#f59e0b' }}>
                  {Math.floor(lockSeconds / 60)}:{String(lockSeconds % 60).padStart(2, '0')}
                </p>
              </div>
            </BorderGlow>
          </div>
        </div>
      ) : (
        <div style={S.page}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
            <DotGrid
              dotSize={6}
              gap={24}
              baseColor="#c7d2fe"
              activeColor="#0058be"
              proximity={140}
              shockRadius={220}
              shockStrength={4}
            />
          </div>

          <div style={{ width: '100%', maxWidth: 400, position: 'relative', zIndex: 1 }}>
            <BorderGlow
              edgeSensitivity={35}
              glowColor="220 80 50"
              backgroundColor="#ffffff"
              borderRadius={20}
              glowRadius={35}
              glowIntensity={0.8}
              colors={['#0058be', '#4648d4', '#38bdf8']}
            >
              <div style={S.card}>
                {/* Header */}
                <div style={S.header}>
                  <div style={S.iconWrap}>🔐</div>
                  <h1 style={S.title}>Login to SecureToken</h1>
                  <p style={S.subtitle}>Research Cryptography Portal</p>
                </div>

                {/* Error */}
                {error && (
                  <div style={S.errorBox}>
                    <span style={{ fontSize: 15, flexShrink: 0 }}>⚠️</span>
                    <p style={S.errorText}>{error}</p>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleLogin} autoComplete="off">
                  {/* Username */}
                  <div style={S.fieldGroup}>
                    <div style={S.labelRow}>
                      <label style={S.label}>Username or Institutional Email</label>
                    </div>
                    <div style={S.inputWrap}>
                      <span style={S.inputIcon}>👤</span>
                      <input
                        id="login-username"
                        type="text"
                        placeholder="e.g. 1RV22CS000"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        onFocus={() => setFocusedField('username')}
                        onBlur={() => setFocusedField(null)}
                        style={inputStyle('username')}
                        autoComplete="username"
                        className="cursor-target"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div style={S.fieldGroup}>
                    <div style={S.labelRow}>
                      <label style={S.label}>Password</label>
                      <button type="button" style={S.forgotLink} className="cursor-target">Forgot Password?</button>
                    </div>
                    <div style={S.inputWrap}>
                      <span style={S.inputIcon}>🔑</span>
                      <input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        style={inputStyle('password')}
                        autoComplete="current-password"
                        className="cursor-target"
                      />
                    </div>
                  </div>

                  {/* Remember checkbox */}
                  <label style={S.checkRow} className="cursor-target">
                    <input
                      type="checkbox"
                      style={S.checkbox}
                      checked={remember}
                      onChange={e => setRemember(e.target.checked)}
                      className="cursor-target"
                    />
                    <span style={S.checkLabel}>Remember this laboratory station</span>
                  </label>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    style={{ ...S.submitBtn, opacity: loading ? 0.75 : 1 }}
                    onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,88,190,.35)'; } }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                    className="cursor-target"
                  >
                    {loading ? (
                      <>
                        <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin .7s linear infinite' }} />
                        Verifying...
                      </>
                    ) : (
                      <>Authenticate Identity →</>
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div style={S.divider}>
                  <span style={S.dividerText}>Research Access</span>
                </div>

                {/* Register link */}
                <div style={S.registerRow}>
                  New here?{' '}
                  <button
                    type="button"
                    style={S.registerLink}
                    onClick={() => navigate('/register')}
                    onMouseEnter={e => { e.target.style.textDecoration = 'underline'; }}
                    onMouseLeave={e => { e.target.style.textDecoration = 'none'; }}
                    className="cursor-target"
                  >
                    Register here
                  </button>
                </div>
              </div>
            </BorderGlow>
          </div>

          {/* Footer label */}
          <p style={{ ...S.footer, position: 'relative', zIndex: 1 }}>
            RVCE CRYPTOGRAPHY LAB • SECURE TOKEN SYSTEM V2.4
          </p>
        </div>
      )}

      {/* Spinner animation */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
