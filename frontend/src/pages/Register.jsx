import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../utils/api';
import BorderGlow from '../components/BorderGlow';
import DotGrid from '../components/DotGrid';
import TargetCursor from '../components/TargetCursor';

/**
 * Register — User registration + QR code setup
 * 100% inline styles — no global CSS conflicts.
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
    padding: '32px 24px',
    position: 'relative',
    overflow: 'hidden',
  },
  card: {
    width: '100%',
    padding: '44px 40px 36px',
    boxSizing: 'border-box',
  },
  header: { textAlign: 'center', marginBottom: 28 },
  iconWrap: {
    width: 64, height: 64, borderRadius: '50%',
    background: 'linear-gradient(135deg, #e8eeff 0%, #d4dbff 100%)',
    border: '1px solid #c2c6d6',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 20px', fontSize: 28,
  },
  title: {
    fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700,
    fontSize: 22, color: '#191b23', margin: '0 0 6px', letterSpacing: '-0.01em',
  },
  subtitle: { fontSize: 13, color: '#424754', margin: 0 },
  fieldGroup: { marginBottom: 18 },
  label: {
    display: 'block', fontSize: 10, fontWeight: 700,
    letterSpacing: '0.1em', textTransform: 'uppercase',
    color: '#424754', marginBottom: 7,
  },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: {
    position: 'absolute', left: 14, fontSize: 15,
    color: '#727785', pointerEvents: 'none', lineHeight: 1,
  },
  input: {
    width: '100%', padding: '11px 14px 11px 38px',
    fontSize: 14, fontFamily: "'Inter',sans-serif", color: '#191b23',
    background: '#f9f9ff', border: '1.5px solid #c2c6d6',
    borderRadius: 10, outline: 'none', boxSizing: 'border-box',
    transition: 'border-color .2s, box-shadow .2s',
  },
  strengthBar: { display: 'flex', gap: 4, marginTop: 6 },
  strengthSeg: { flex: 1, height: 4, borderRadius: 99 },
  submitBtn: {
    width: '100%', padding: '13px 24px',
    background: 'linear-gradient(135deg, #0058be 0%, #4648d4 100%)',
    color: '#fff', fontWeight: 700, fontSize: 15,
    fontFamily: "'Inter',sans-serif",
    border: 'none', borderRadius: 10, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, transition: 'transform .2s, box-shadow .2s, opacity .2s',
    marginTop: 8,
  },
  errorBox: {
    background: '#fff1f1', border: '1px solid #fca5a5',
    borderRadius: 8, padding: '10px 14px', marginBottom: 16,
    display: 'flex', alignItems: 'center', gap: 8,
  },
  errorText: { fontSize: 13, color: '#991b1b', margin: 0, lineHeight: 1.5 },
  divider: { textAlign: 'center', margin: '20px 0 8px' },
  dividerText: {
    fontSize: 11, fontWeight: 700, letterSpacing: '0.1em',
    textTransform: 'uppercase', color: '#9ba1b0',
  },
  registerRow: { textAlign: 'center', fontSize: 13, color: '#424754', marginTop: 4 },
  linkBtn: {
    color: '#0058be', fontWeight: 700, textDecoration: 'none',
    cursor: 'pointer', background: 'none', border: 'none',
    padding: 0, fontSize: 13, fontFamily: "'Inter',sans-serif",
  },
  footer: { marginTop: 24, textAlign: 'center', fontSize: 11, color: '#9ba1b0', letterSpacing: '0.02em' },
};

function passwordStrength(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}

const STRENGTH_COLORS = ['#e1e2ec', '#ba1a1a', '#f59e0b', '#2563eb', '#16a34a'];
const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];

export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [focusedField, setFocusedField] = useState(null);

  const strength = passwordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password || !confirmPassword || !phoneNumber.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const res = await registerUser(username.trim(), password, phoneNumber.trim());
    setLoading(false);
    if (res.success) {
      setResult(res.data);
    } else {
      setError(res.message || 'Registration failed. Please try again.');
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

        {/* ── QR Code success screen ────────────────────────── */}
        {result ? (
          <div style={{ width: '100%', maxWidth: 480, position: 'relative', zIndex: 1 }}>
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
                <div style={S.header}>
                  <div style={{ ...S.iconWrap, background: 'linear-gradient(135deg,#d1fae5,#a7f3d0)', border: '1px solid #6ee7b7' }}>✅</div>
                  <h1 style={S.title}>Registration Successful!</h1>
                  <p style={S.subtitle}>Welcome, <strong style={{ color: '#0058be' }}>{result.username}</strong></p>
                </div>

                {/* QR Code */}
                <div style={{ background: '#f9f9ff', border: '1px solid #c2c6d6', borderRadius: 16, padding: 20, textAlign: 'center', marginBottom: 24 }}>
                  <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#424754', marginBottom: 12 }}>
                    📱 Scan with Google Authenticator
                  </p>
                  <img
                    src={result.qr_code_base64}
                    alt="Google Authenticator QR Code"
                    style={{ width: 200, height: 200, imageRendering: 'pixelated', margin: '0 auto', display: 'block', borderRadius: 8 }}
                  />
                </div>

                {/* Steps */}
                <div style={{ marginBottom: 20 }}>
                  {['Open Google Authenticator on your phone', 'Tap "+" → "Scan QR code"', 'Point camera at the QR code above'].map((step, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 10 }}>
                      <span style={{ flexShrink: 0, width: 22, height: 22, borderRadius: '50%', background: '#0058be', color: '#fff', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                      <span style={{ fontSize: 13, color: '#424754', lineHeight: 1.6, paddingTop: 2 }}>{step}</span>
                    </div>
                  ))}
                </div>

                {/* Manual key */}
                <div style={{ background: '#f2f3fd', border: '1px solid #c2c6d6', borderRadius: 10, padding: '12px 16px', marginBottom: 24 }}>
                  <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#727785', marginBottom: 6 }}>Manual entry key</p>
                  <p style={{ fontFamily: "'JetBrains Mono','Courier New',monospace", fontSize: 13, color: '#0058be', wordBreak: 'break-all', margin: 0, userSelect: 'all' }}>
                    {result.secret_key}
                  </p>
                </div>

                <button
                  type="button"
                  style={S.submitBtn}
                  onClick={() => navigate('/login')}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,88,190,.35)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                  className="cursor-target"
                >
                  ✅ I've scanned it → Continue to Login
                </button>
              </div>
            </BorderGlow>
          </div>
        ) : (
          /* ── Registration form ─────────────────────────────── */
          <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>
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
                <div style={S.header}>
                  <div style={S.iconWrap}>🔐</div>
                  <h1 style={S.title}>Create Your Account</h1>
                  <p style={S.subtitle}>Research Cryptography Portal · DAA Project</p>
                </div>

                {error && (
                  <div style={S.errorBox}>
                    <span style={{ fontSize: 15, flexShrink: 0 }}>⚠️</span>
                    <p style={S.errorText}>{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  {/* Username */}
                  <div style={S.fieldGroup}>
                    <label style={S.label}>Username or Institutional Email</label>
                    <div style={S.inputWrap}>
                      <span style={S.inputIcon}>👤</span>
                      <input
                        id="register-username"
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

                  {/* Phone Number */}
                  <div style={S.fieldGroup}>
                    <label style={S.label}>Phone Number (for OTP delivery)</label>
                    <div style={S.inputWrap}>
                      <span style={S.inputIcon}>📞</span>
                      <input
                        id="register-phone"
                        type="tel"
                        placeholder="e.g. +91 98765 43210"
                        value={phoneNumber}
                        onChange={e => setPhoneNumber(e.target.value)}
                        onFocus={() => setFocusedField('phone')}
                        onBlur={() => setFocusedField(null)}
                        style={inputStyle('phone')}
                        autoComplete="tel"
                        className="cursor-target"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div style={S.fieldGroup}>
                    <label style={S.label}>Password</label>
                    <div style={S.inputWrap}>
                      <span style={S.inputIcon}>🔑</span>
                      <input
                        id="register-password"
                        type="password"
                        placeholder="Min. 6 characters"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        style={inputStyle('password')}
                        autoComplete="new-password"
                        className="cursor-target"
                      />
                    </div>
                    {/* Strength bar */}
                    {password.length > 0 && (
                      <div>
                        <div style={S.strengthBar}>
                          {[1, 2, 3, 4].map(i => (
                            <div key={i} style={{ ...S.strengthSeg, background: i <= strength ? STRENGTH_COLORS[strength] : '#e1e2ec' }} />
                          ))}
                        </div>
                        <p style={{ fontSize: 11, color: STRENGTH_COLORS[strength], marginTop: 4, fontWeight: 600 }}>
                          {STRENGTH_LABELS[strength]}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div style={S.fieldGroup}>
                    <label style={S.label}>Confirm Password</label>
                    <div style={S.inputWrap}>
                      <span style={S.inputIcon}>{confirmPassword && confirmPassword === password ? '✅' : '🔒'}</span>
                      <input
                        id="register-confirm-password"
                        type="password"
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        onFocus={() => setFocusedField('confirm')}
                        onBlur={() => setFocusedField(null)}
                        style={{
                          ...inputStyle('confirm'),
                          borderColor: confirmPassword && confirmPassword !== password ? '#ba1a1a' : focusedField === 'confirm' ? '#0058be' : '#c2c6d6',
                        }}
                        autoComplete="new-password"
                        className="cursor-target"
                      />
                    </div>
                    {confirmPassword && confirmPassword !== password && (
                      <p style={{ fontSize: 11, color: '#ba1a1a', marginTop: 4 }}>Passwords do not match</p>
                    )}
                  </div>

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
                        Creating account...
                      </>
                    ) : '🚀 Register & Get QR Code'}
                  </button>
                </form>

                <div style={S.divider}>
                  <span style={S.dividerText}>Already Registered?</span>
                </div>
                <div style={S.registerRow}>
                  Already have an account?{' '}
                  <button type="button" style={S.linkBtn} onClick={() => navigate('/login')}
                    onMouseEnter={e => e.target.style.textDecoration = 'underline'}
                    onMouseLeave={e => e.target.style.textDecoration = 'none'}
                    className="cursor-target"
                  >Login here</button>
                </div>
              </div>
            </BorderGlow>
          </div>
        )}

        <p style={{ ...S.footer, position: 'relative', zIndex: 1 }}>RVCE CRYPTOGRAPHY LAB • SECURE TOKEN SYSTEM V2.4</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
