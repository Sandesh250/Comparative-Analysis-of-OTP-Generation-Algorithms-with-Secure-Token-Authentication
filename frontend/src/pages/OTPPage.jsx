import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { verifyOTP, generateLoginOTP } from '../utils/api';
import OTPTimer from '../components/OTPTimer';
import BorderGlow from '../components/BorderGlow';
import DotGrid from '../components/DotGrid';
import TargetCursor from '../components/TargetCursor';

/**
 * OTPPage — Step 2: OTP verification with technique selector
 * 100% inline styles — no global CSS conflicts.
 */

const TECHNIQUES = [
  { value: 'totp',   label: 'TOTP (Time-Based)',     emoji: '⏱️',  desc: 'Use your Google Authenticator app' },
  { value: 'hotp',   label: 'HOTP (Counter-Based)',  emoji: '🔢',  desc: 'Counter increments each use' },
  { value: 'math',   label: 'Modulo Math OTP',       emoji: '🔣',  desc: 'Simple arithmetic — educational only' },
  { value: 'sha256', label: 'SHA-256 Direct Hash',   emoji: '#️⃣', desc: 'Raw hash without HMAC' },
  { value: 'skey',   label: 'S/KEY Hash Chain',      emoji: '🔗',  desc: 'Lamport forward-secure chain' },
  { value: 'random', label: 'Random CSPRNG',         emoji: '🎲',  desc: 'Server-stored like SMS OTP' },
];

const S = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(145deg, #f5f7ff 0%, #eef2ff 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Inter', sans-serif",
    padding: '24px',
    gap: 32,
    flexWrap: 'wrap',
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
  badge: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    background: 'rgba(0,88,190,.1)', color: '#0058be',
    fontSize: 11, fontWeight: 700, padding: '4px 12px',
    borderRadius: 99, marginBottom: 12, letterSpacing: '0.02em',
  },
  title: {
    fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700,
    fontSize: 22, color: '#191b23', margin: '0 0 6px', letterSpacing: '-0.01em',
  },
  subtitle: { fontSize: 13, color: '#424754', margin: 0 },
  sectionLabel: {
    fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
    textTransform: 'uppercase', color: '#424754', marginBottom: 8, display: 'block',
  },
  select: {
    width: '100%', padding: '11px 14px', fontSize: 14,
    fontFamily: "'Inter',sans-serif", color: '#191b23',
    background: '#f9f9ff', border: '1.5px solid #c2c6d6',
    borderRadius: 10, outline: 'none', cursor: 'pointer',
    boxSizing: 'border-box', appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23424754' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center',
  },
  techDesc: { fontSize: 12, color: '#727785', marginTop: 5 },
  timerBox: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#f2f3fd', borderRadius: 12, padding: '16px 0', marginBottom: 0,
  },
  genBtn: {
    width: '100%', padding: '11px 20px',
    background: '#f2f3fd', border: '1.5px solid #c2c6d6',
    color: '#0058be', fontWeight: 600, fontSize: 14,
    fontFamily: "'Inter',sans-serif", borderRadius: 10,
    cursor: 'pointer', display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: 8, transition: 'all .2s',
  },
  generatedBox: {
    background: 'linear-gradient(135deg, #eef5ff, #e8eaff)',
    border: '1.5px solid #c2c6d6', borderRadius: 14,
    padding: '16px 20px', textAlign: 'center',
  },
  generatedOTP: {
    fontFamily: "'JetBrains Mono','Courier New',monospace",
    fontSize: 36, fontWeight: 700, letterSpacing: '0.15em',
    color: '#0058be', margin: '8px 0 4px',
  },
  otpInput: {
    width: '100%', padding: '16px 14px', fontSize: 28,
    fontFamily: "'JetBrains Mono','Courier New',monospace",
    fontWeight: 700, letterSpacing: '0.3em', color: '#191b23',
    background: '#f9f9ff', border: '1.5px solid #c2c6d6',
    borderRadius: 12, outline: 'none', boxSizing: 'border-box',
    textAlign: 'center', transition: 'border-color .2s, box-shadow .2s',
  },
  attemptsRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 10, padding: '10px 16px',
    background: '#fff8e1', borderRadius: 10, border: '1px solid #fde68a',
  },
  errorBox: {
    background: '#fff1f1', border: '1px solid #fca5a5',
    borderRadius: 8, padding: '10px 14px',
    display: 'flex', alignItems: 'center', gap: 8,
  },
  errorText: { fontSize: 13, color: '#991b1b', margin: 0, lineHeight: 1.5 },
  submitBtn: {
    width: '100%', padding: '14px 24px',
    background: 'linear-gradient(135deg, #0058be 0%, #4648d4 100%)',
    color: '#fff', fontWeight: 700, fontSize: 15,
    fontFamily: "'Inter',sans-serif",
    border: 'none', borderRadius: 10, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, transition: 'transform .2s, box-shadow .2s, opacity .2s',
  },
  backBtn: {
    width: '100%', padding: '10px', background: 'none', border: 'none',
    color: '#727785', fontSize: 13, cursor: 'pointer', marginTop: 8,
    fontFamily: "'Inter',sans-serif", transition: 'color .2s',
  },
  // Info panel (right side)
  infoPanel: {
    width: 300, flexShrink: 0,
    display: 'flex', flexDirection: 'column', gap: 12,
    position: 'relative', zIndex: 1,
  },
  infoTitle: {
    fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700,
    fontSize: 17, color: '#191b23', marginBottom: 4,
  },
  infoCard: {
    background: '#fff', borderRadius: 14, padding: '16px 18px',
    border: '1px solid #e1e2ec',
    boxShadow: '0 2px 8px rgba(0,0,0,.04)',
    cursor: 'pointer', transition: 'transform .2s, border-color .2s',
    position: 'relative', zIndex: 1,
  },
  infoCardEmoji: { fontSize: 22, marginBottom: 6, display: 'block' },
  infoCardTitle: { fontSize: 13, fontWeight: 700, color: '#191b23', marginBottom: 4 },
  infoCardDesc: { fontSize: 12, color: '#424754', lineHeight: 1.5 },
  lockPage: {
    minHeight: '100vh',
    background: 'linear-gradient(145deg, #f5f7ff 0%, #eef2ff 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'Inter',sans-serif", padding: '24px',
    position: 'relative',
    overflow: 'hidden',
  },
  lockCard: {
    width: '100%', padding: '48px 40px', boxSizing: 'border-box',
    textAlign: 'center',
  },
};

export default function OTPPage({ userId, phoneNumber, onVerify }) {
  const navigate = useNavigate();
  const [technique, setTechnique] = useState('totp');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [failCount, setFailCount] = useState(0);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [generatedOTP, setGeneratedOTP] = useState(null);
  const [showGenerated, setShowGenerated] = useState(false);
  const [otpFocused, setOtpFocused] = useState(false);

  useEffect(() => {
    if (!locked || lockSeconds <= 0) return;
    const t = setInterval(() => setLockSeconds(p => { if (p <= 1) { setLocked(false); return 0; } return p - 1; }), 1000);
    return () => clearInterval(t);
  }, [locked, lockSeconds]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    if (!otp || otp.length !== 6) { setError('Please enter a 6-digit OTP code.'); return; }
    setLoading(true);
    const res = await verifyOTP(userId, otp, technique);
    setLoading(false);
    if (res.success) {
      onVerify(res.data);
      navigate('/dashboard');
    } else {
      if (res.data?.locked) { setLocked(true); setLockSeconds(res.data.locked_seconds); }
      setFailCount(res.data?.fail_count || failCount + 1);
      setMaxAttempts(res.data?.max_attempts || 3);
      setError(res.message || 'OTP verification failed. Please try again.');
      setOtp('');
    }
  };

  const handleGenerate = async () => {
    if (technique === 'totp') return;
    setLoading(true);
    const res = await generateLoginOTP(technique, userId);
    setLoading(false);
    if (res.success) { setGeneratedOTP(res.data); setShowGenerated(true); }
    else setError(res.message || 'Failed to generate OTP.');
  };

  const handleTechniqueChange = (v) => {
    setTechnique(v);
    setOtp(''); setShowGenerated(false);
    setGeneratedOTP(null); setError('');
  };

  const maskedPhone = useCallback(() => {
    if (!phoneNumber) return 'registered research device';
    const clean = phoneNumber.replace(/\s+/g, '');
    if (clean.length > 4) {
      return `registered device (...${clean.slice(-4)})`;
    }
    return `registered device (${phoneNumber})`;
  }, [phoneNumber]);

  const currentTech = TECHNIQUES.find(t => t.value === technique);

  return (
    <>
      <TargetCursor targetSelector=".cursor-target" spinDuration={2} hideDefaultCursor={true} parallaxOn={true} />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap" />
      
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
                <div style={{ fontSize: 52, marginBottom: 16 }}>🔒</div>
                <h2 style={{ fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700, fontSize: 22, color: '#ba1a1a', margin: '0 0 10px' }}>Account Temporarily Locked</h2>
                <p style={{ fontSize: 14, color: '#424754', margin: '0 0 24px', lineHeight: 1.6 }}>Too many failed OTP attempts. Please wait before retrying.</p>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                  <OTPTimer seconds={lockSeconds} maxSeconds={lockSeconds} onExpire={() => { setLocked(false); setLockSeconds(0); }} />
                </div>
                <p style={{ fontSize: 22, fontFamily: 'monospace', fontWeight: 700, color: '#f59e0b' }}>
                  {Math.floor(lockSeconds / 60)}:{String(lockSeconds % 60).padStart(2, '0')}
                </p>
                <p style={{ fontSize: 12, color: '#9ba1b0', marginTop: 12 }}>Failed attempts: {failCount}</p>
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

          {/* ── OTP Card ──────────────────────────────── */}
          <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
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
                  <div style={S.iconWrap}>🔑</div>
                  <div style={S.badge}>Step 2 of 2 · 2FA</div>
                  <h1 style={S.title}>Verification Required</h1>
                  <p style={S.subtitle}>Enter the 6-digit cryptographic token sent to your {maskedPhone()}.</p>
                </div>

                <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                  {/* Technique selector */}
                  <div>
                    <label style={S.sectionLabel}>OTP Technique</label>
                    <select
                      id="technique-selector"
                      value={technique}
                      onChange={e => handleTechniqueChange(e.target.value)}
                      style={S.select}
                      className="cursor-target"
                    >
                      {TECHNIQUES.map(t => (
                        <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>
                      ))}
                    </select>
                    <p style={S.techDesc}>{currentTech?.desc}</p>
                  </div>

                  {/* TOTP Timer */}
                  {technique === 'totp' && (
                    <div style={S.timerBox}>
                      <OTPTimer
                        seconds={30 - (Math.floor(Date.now() / 1000) % 30)}
                        maxSeconds={30}
                        onExpire={() => {}}
                      />
                    </div>
                  )}

                  {/* Generate OTP button (non-TOTP) */}
                  {technique !== 'totp' && !showGenerated && (
                    <button
                      type="button"
                      style={S.genBtn}
                      onClick={handleGenerate}
                      disabled={loading}
                      onMouseEnter={e => { e.currentTarget.style.background = '#e8eaff'; e.currentTarget.style.borderColor = '#0058be'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#f2f3fd'; e.currentTarget.style.borderColor = '#c2c6d6'; }}
                      className="cursor-target"
                    >
                      📤 Generate {currentTech?.label} OTP
                    </button>
                  )}

                  {/* Generated OTP display */}
                  {showGenerated && generatedOTP && (
                    <>
                      <div style={S.generatedBox}>
                        <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#0058be', margin: 0 }}>Generated OTP</p>
                        <p style={S.generatedOTP}>{generatedOTP.otp}</p>
                        <p style={{ fontSize: 12, color: '#727785', margin: 0 }}>
                          {generatedOTP.expires_in > 0 ? `Expires in ${generatedOTP.expires_in}s` : 'No expiry (counter-based)'}
                        </p>
                      </div>
                      <div style={{
                        background: 'rgba(22, 163, 74, 0.08)',
                        border: '1px solid rgba(22, 163, 74, 0.2)',
                        borderRadius: 12,
                        padding: '12px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        marginTop: 8,
                        marginBottom: 4,
                      }}>
                        <span style={{ fontSize: 18 }}>📩</span>
                        <p style={{ fontSize: 12, color: '#16a34a', margin: 0, fontWeight: 600, textAlign: 'left', lineHeight: 1.4 }}>
                          [SMS Simulation] OTP code sent successfully to: {maskedPhone()}
                        </p>
                      </div>
                    </>
                  )}

                  {/* OTP input */}
                  <div>
                    <label style={S.sectionLabel}>6-Digit OTP Code</label>
                    <input
                      id="otp-input"
                      type="text"
                      inputMode="numeric"
                      placeholder="000000"
                      maxLength={6}
                      value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                      onFocus={() => setOtpFocused(true)}
                      onBlur={() => setOtpFocused(false)}
                      style={{
                        ...S.otpInput,
                        borderColor: otpFocused ? '#0058be' : '#c2c6d6',
                        boxShadow: otpFocused ? '0 0 0 3px rgba(0,88,190,.12)' : 'none',
                      }}
                      autoComplete="one-time-code"
                      className="cursor-target"
                    />
                  </div>

                  {/* Attempt counter */}
                  {failCount > 0 && (
                    <div style={S.attemptsRow}>
                      <span style={{ fontSize: 16 }}>⚠️</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#92400e' }}>
                        {failCount} of {maxAttempts} attempts used
                      </span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {Array.from({ length: maxAttempts }).map((_, i) => (
                          <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: i < failCount ? '#ef4444' : '#e1e2ec' }} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Error */}
                  {error && (
                    <div style={S.errorBox}>
                      <span style={{ fontSize: 15, flexShrink: 0 }}>⚠️</span>
                      <p style={S.errorText}>{error}</p>
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    style={{ ...S.submitBtn, opacity: (loading || otp.length !== 6) ? 0.6 : 1, cursor: otp.length !== 6 ? 'not-allowed' : 'pointer' }}
                    onMouseEnter={e => { if (otp.length === 6 && !loading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,88,190,.35)'; } }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                    className="cursor-target"
                  >
                    {loading ? (
                      <>
                        <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin .7s linear infinite' }} />
                        Verifying...
                      </>
                    ) : '🔓 Verify OTP & Login'}
                  </button>

                  <button
                    type="button"
                    style={S.backBtn}
                    onClick={() => navigate('/login')}
                    onMouseEnter={e => e.target.style.color = '#0058be'}
                    onMouseLeave={e => e.target.style.color = '#727785'}
                    className="cursor-target"
                  >
                    ← Back to credentials
                  </button>
                </form>
              </div>
            </BorderGlow>
          </div>

          {/* ── Info panel (right side) ────────────────── */}
          <div style={S.infoPanel} className="otp-info-panel" role="complementary">
            <p style={S.infoTitle}>Techniques Overview</p>
            {TECHNIQUES.map(t => (
              <div
                key={t.value}
                style={{
                  ...S.infoCard,
                  borderColor: technique === t.value ? '#0058be' : '#e1e2ec',
                  background: technique === t.value ? '#f0f5ff' : '#fff',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#0058be'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = technique === t.value ? '#0058be' : '#e1e2ec'; }}
                onClick={() => handleTechniqueChange(t.value)}
                className="cursor-target"
              >
                <span style={S.infoCardEmoji}>{t.emoji}</span>
                <p style={S.infoCardTitle}>{t.label}</p>
                <p style={S.infoCardDesc}>{t.desc}</p>
              </div>
            ))}
          </div>

        </div>
      )}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 900px) { .otp-info-panel { display: none !important; } }
      `}</style>
    </>
  );
}
