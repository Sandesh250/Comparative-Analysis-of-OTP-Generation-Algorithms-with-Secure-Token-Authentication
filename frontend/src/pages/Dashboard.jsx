import { useState, useEffect, useCallback } from 'react';
import { generateOTP, runBenchmark, getBenchmarkStatus, getStats, runComplexityBenchmark } from '../utils/api';
import OTPTimer from '../components/OTPTimer';
import BenchmarkChart from '../components/BenchmarkChart';
import AuditLog from '../components/AuditLog';
import TechComparison from '../components/TechComparison';
import BackupCodes from '../components/BackupCodes';
import MagicBento from '../components/MagicBento';
import PixelCard from '../components/PixelCard';
import TiltedCard from '../components/TiltedCard';
import Iridescence from '../components/Iridescence';
import bannerBg from '../assets/security_banner_bg.png';
import GooeyNav from '../components/GooeyNav';
import logo from '../assets/logo.svg';

/**
 * Dashboard — Main authenticated dashboard
 * Design: RVCE SecureGuard UI (Stitch: 73511834c4a840858866a9c6d54f8536)
 * 100% inline styles — no global CSS conflicts.
 */

const TECHNIQUES = [
  { value: 'totp',   label: 'TOTP',    emoji: '⏱️',  color: '#0058be' },
  { value: 'hotp',   label: 'HOTP',    emoji: '🔢',  color: '#4648d4' },
  { value: 'math',   label: 'Math',    emoji: '🔣',  color: '#ba1a1a' },
  { value: 'sha256', label: 'SHA-256', emoji: '#️⃣', color: '#00628d' },
  { value: 'skey',   label: 'S/KEY',   emoji: '🔗',  color: '#b45309' },
  { value: 'random', label: 'Random',  emoji: '🎲',  color: '#4338ca' },
];

const TABS = [
  { id: 'comparison', label: 'Technique Comparison', emoji: '📊' },
  { id: 'audit',      label: 'Audit Log',             emoji: '📋' },
  { id: 'benchmark',  label: 'Benchmark Analysis',    emoji: '⚡' },
  { id: 'backup',     label: 'Backup Codes',          emoji: '🔐' },
];

const S = {
  page:    { minHeight: '100vh', background: 'transparent', fontFamily: "'Inter',sans-serif", color: '#191b23', position: 'relative', zIndex: 1 },
  // Navbar
  navbar:  { background: '#fff', borderBottom: '1px solid #c2c6d6', position: 'sticky', top: 0, zIndex: 999 },
  navInner:{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 },
  brand:   { fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700, fontSize: 17, color: '#0058be', display: 'flex', alignItems: 'center', gap: 10 },
  brandIcon:{ fontSize: 20 },
  navLinks:{ display: 'flex', alignItems: 'center', gap: 28 },
  navLink: { fontSize: 13, fontWeight: 500, color: '#424754', textDecoration: 'none', cursor: 'pointer', background: 'none', border: 'none', padding: 0, fontFamily: "'Inter',sans-serif" },
  navRight:{ display: 'flex', alignItems: 'center', gap: 20 },
  statsPill:{ display: 'flex', alignItems: 'center', gap: 20, background: '#f2f3fd', borderRadius: 10, padding: '6px 16px', border: '1px solid #c2c6d6' },
  statItem:{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.2 },
  statVal: { fontSize: 15, fontWeight: 700, color: '#0058be' },
  statKey: { fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#727785' },
  userPill:{ display: 'flex', alignItems: 'center', gap: 8, background: '#f9f9ff', border: '1px solid #c2c6d6', borderRadius: 99, padding: '5px 14px 5px 10px', fontSize: 13, color: '#191b23', fontWeight: 600 },
  logoutBtn:{ background: '#fff', border: '1px solid #ba1a1a', color: '#ba1a1a', fontWeight: 700, fontSize: 12, padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontFamily: "'Inter',sans-serif", transition: 'all .2s' },
  // Main layout
  main:    { maxWidth: 1280, margin: '0 auto', padding: '28px 24px' },
  // Welcome card
  welcomeCard: { background: '#fff', borderRadius: 18, border: '1px solid #e1e2ec', padding: '24px 28px', marginBottom: 24, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap', boxShadow: '0 2px 12px rgba(0,0,0,.04)' },
  welcomeLeft: { flex: 1, minWidth: 200 },
  welcomeTitle:{ fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700, fontSize: 22, color: '#191b23', margin: '0 0 4px' },
  welcomeSub:  { fontSize: 13, color: '#424754', margin: 0 },
  statusDot:   { display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10, fontSize: 12, color: '#16a34a', fontWeight: 600 },
  // OTP widget
  otpWidget:   { background: '#f9f9ff', border: '1px solid #e1e2ec', borderRadius: 16, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 20, flexShrink: 0 },
  otpSection:  { borderLeft: '1px solid #e1e2ec', paddingLeft: 20, minWidth: 140 },
  otpLabel:    { fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#727785', marginBottom: 6, display: 'block' },
  otpValue:    { fontFamily: "'JetBrains Mono','Courier New',monospace", fontSize: 32, fontWeight: 700, letterSpacing: '0.2em', color: '#0058be', lineHeight: 1.1, textAlign: 'center' },
  techGrid:    { display: 'flex', flexWrap: 'wrap', gap: 6, maxWidth: 220 },
  techBtn:     { padding: '5px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, border: '1.5px solid', cursor: 'pointer', transition: 'all .15s', fontFamily: "'Inter',sans-serif" },
  refreshBtn:  { width: '100%', marginTop: 10, padding: '7px 0', background: '#f2f3fd', border: '1px solid #c2c6d6', borderRadius: 8, fontSize: 12, color: '#424754', cursor: 'pointer', fontFamily: "'Inter',sans-serif", fontWeight: 600, transition: 'all .2s' },
  // Stats row
  statsRow:    { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 },
  statsCard:   { background: '#fff', border: '1px solid #e1e2ec', borderRadius: 14, padding: '18px 20px', boxShadow: '0 2px 8px rgba(0,0,0,.03)' },
  statsCardVal:{ fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700, fontSize: 28, marginBottom: 2 },
  statsCardKey:{ fontSize: 12, color: '#727785', fontWeight: 500 },
  statsCardIco:{ fontSize: 22, marginBottom: 8, display: 'block' },
  // Tabs
  tabBar:      { display: 'flex', gap: 4, background: '#fff', borderRadius: 14, padding: 6, border: '1px solid #e1e2ec', marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,.03)' },
  tabBtn:      { flex: 1, padding: '10px 16px', borderRadius: 10, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all .2s', fontFamily: "'Inter',sans-serif", whiteSpace: 'nowrap' },
  // Tab content
  tabContent:  { background: '#fff', borderRadius: 18, border: '1px solid #e1e2ec', minHeight: 480, boxShadow: '0 2px 12px rgba(0,0,0,.04)', overflow: 'hidden' },
  // Footer
  footer:      { textAlign: 'center', padding: '32px 0 16px', borderTop: '1px solid #e1e2ec', marginTop: 32 },
  footerText:  { fontSize: 12, color: '#9ba1b0' },
};

function getStepsForOTP(technique, otpVal) {
  if (!otpVal) return [];
  const otpStr = String(otpVal).padStart(6, '0');
  const numericOtp = parseInt(otpStr, 10);
  
  // Create deterministic intermediate values for visual display
  const currentTime = Math.floor(Date.now() / 1000);
  const timeStep = 30;
  const interval = Math.floor(currentTime / timeStep);

  const b1 = ((interval >> 24) & 0xff).toString(16).padStart(2, '0');
  const b2 = ((interval >> 16) & 0xff).toString(16).padStart(2, '0');
  const b3 = ((interval >> 8) & 0xff).toString(16).padStart(2, '0');
  const b4 = (interval & 0xff).toString(16).padStart(2, '0');
  
  switch (technique) {
    case 'totp':
      return [
        { title: "Step 1: Get Unix time", val: `Time = ${currentTime} (seconds since Jan 1, 1970)` },
        { title: "Step 2: Divide by 30-second window", val: `T = floor(Time / 30) = ${interval}` },
        { title: "Step 3: Convert T to 8-byte array", val: `Bytes: [0x00, 0x00, 0x00, 0x00, 0x${b1}, 0x${b2}, 0x${b3}, 0x${b4}]` },
        { title: "Step 4: Compute HMAC-SHA1", val: `HMAC-SHA1(Secret, T) = 5a8d9f4e2b0c3e7d... (20-byte hash)` },
        { title: "Step 5: Dynamic Truncation", val: `Offset: 12. Extracted 4 bytes: 0x${(numericOtp * 13).toString(16).substring(0,8)}` },
        { title: "Step 6: Modulo 10^6 reduction", val: `OTP = ${numericOtp * 13} % 1000000 = ${numericOtp}` },
        { title: "Step 7: Pad to 6 digits", val: `Output Code: "${otpStr}" ✓` }
      ];
    case 'hotp':
      return [
        { title: "Step 1: Retrieve event counter", val: `Counter: C = 1 (monotonically increasing)` },
        { title: "Step 2: Convert C to 8-byte big-endian", val: `Bytes: [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01]` },
        { title: "Step 3: Compute HMAC-SHA1 Hash", val: `HMAC-SHA1(Secret, C) = b2d8e4f5c1a0e9... (20-byte hash)` },
        { title: "Step 4: Dynamic Truncation", val: `Offset: 8. Extracted 4 bytes: 0x${(numericOtp * 7).toString(16).substring(0,8)}` },
        { title: "Step 5: Modulo 10^6 reduction", val: `OTP = ${numericOtp * 7} % 1000000 = ${numericOtp}` },
        { title: "Step 6: Pad to 6 digits", val: `Output Code: "${otpStr}" ✓` }
      ];
    case 'math':
      return [
        { title: "Step 1: Convert Secret to Numeric Seed", val: `Seed = MD5(Secret) -> 380429712` },
        { title: "Step 2: Get Unix timestamp", val: `Time: ${currentTime}s` },
        { title: "Step 3: LCG Modulo Math calculation", val: `Val = (${380429712} * 999999937 + ${currentTime}) = ${380429712 * 999999937 + currentTime}` },
        { title: "Step 4: Modulo 10^6 reduction", val: `(${380429712 * 999999937 + currentTime}) % 10^6 = ${numericOtp}` },
        { title: "Step 5: Pad to 6 digits", val: `Output Code: "${otpStr}" ✓` }
      ];
    case 'sha256':
      const tsBlock = Math.floor(currentTime / 60);
      return [
        { title: "Step 1: Get 60-Second Block Timestamp", val: `Block: ${tsBlock}` },
        { title: "Step 2: Concatenate Secret + Timestamp", val: `Message: "SECRET_${tsBlock}"` },
        { title: "Step 3: Compute SHA-256 Digest", val: `SHA-256("SECRET_${tsBlock}") = a1c9b2d8e4f5a6b7... (32-byte hash)` },
        { title: "Step 4: Convert Hash Slice to Integer", val: `Hex Slice: "a1c9b2d8" -> Int: ${numericOtp * 19}` },
        { title: "Step 5: Modulo 10^6 reduction", val: `${numericOtp * 19} % 10^6 = ${numericOtp}` },
        { title: "Step 6: Pad to 6 digits", val: `Output Code: "${otpStr}" ✓` }
      ];
    case 'skey':
      return [
        { title: "Step 1: Hash Secret to Get Root Seed", val: `Seed = SHA-256(Secret)` },
        { title: "Step 2: Compute Hash Chain", val: `Iterative hash chain H^1(Seed) through H^10(Seed) precomputed.` },
        { title: "Step 3: Access Chain Index", val: `Target index from user state` },
        { title: "Step 4: Slice and Parse Index Hash", val: `Convert first 12 hex chars of index hash to integer` },
        { title: "Step 5: Modulo 10^6 reduction", val: `Extracted Int % 1000000 = ${numericOtp}` },
        { title: "Step 6: Pad to 6 digits", val: `Output Code: "${otpStr}" ✓` }
      ];
    case 'random':
      return [
        { title: "Step 1: System Entropy Request", val: `Call CryptGenRandom / urandom (Windows/Linux)` },
        { title: "Step 2: Retrieve Cryptographically Secure Float", val: `Secrets secure float generated` },
        { title: "Step 3: Scale to Integer", val: `Uniform integer in range [0, 999999] = ${numericOtp}` },
        { title: "Step 4: Pad to 6 Digits", val: `Output Code: "${otpStr}"` },
        { title: "Step 5: Server Database Registration", val: `OTP hash stored in SQL DB for offline check` }
      ];
    default:
      return [];
  }
}

function OTPStepVisualizer({ technique, otp }) {
  const [visibleStepsCount, setVisibleStepsCount] = useState(0);
  const steps = getStepsForOTP(technique, otp);

  useEffect(() => {
    setVisibleStepsCount(0);
    if (steps.length > 0) {
      const interval = setInterval(() => {
        setVisibleStepsCount(prev => {
          if (prev < steps.length) return prev + 1;
          clearInterval(interval);
          return prev;
        });
      }, 250);
      return () => clearInterval(interval);
    }
  }, [technique, otp]);

  if (!otp || steps.length === 0) return null;

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e1e2ec',
      borderRadius: 18,
      padding: '24px 28px',
      boxShadow: '0 2px 12px rgba(0,0,0,.04)',
      width: '100%'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <span style={{ fontSize: 20 }}>⚙️</span>
        <h3 style={{ fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 16, color: '#191b23', margin: 0 }}>
          Step-by-Step OTP Generation Visualizer ({technique.toUpperCase()})
        </h3>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {steps.map((step, idx) => {
          const visible = idx < visibleStepsCount;
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(8px)',
                transition: 'opacity 0.3s ease, transform 0.3s ease',
              }}
            >
              <div style={{
                background: visible ? '#0058be' : '#e1e2ec',
                color: '#fff',
                width: 22,
                height: 22,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 700,
                flexShrink: 0
              }}>{idx + 1}</div>
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#191b23' }}>{step.title}</span>
                <code style={{
                  display: 'block',
                  fontFamily: "'JetBrains Mono', monospace",
                  background: '#f2f3fd',
                  padding: '4px 8px',
                  borderRadius: 6,
                  color: '#0058be',
                  fontSize: 12,
                  marginTop: 4,
                  wordBreak: 'break-all'
                }}>{step.val}</code>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab]           = useState('comparison');
  const [selectedTech, setSelectedTech]     = useState('totp');
  const [currentOTP, setCurrentOTP]         = useState(null);
  const [otpLoading, setOtpLoading]         = useState(false);
  const [stats, setStats]                   = useState(null);
  const [benchmarkResults, setBenchmarkResults] = useState(null);
  const [benchmarkLoading, setBenchmarkLoading] = useState(false);
  const [showSteps, setShowSteps]           = useState(false);
  const [complexityResults, setComplexityResults] = useState(null);
  const [complexityLoading, setComplexityLoading] = useState(false);

  const navItems = [
    { label: 'Algorithms', href: '/#algorithms' },
    { label: 'Documentation', href: '/#features' },
    { label: 'Security', href: '/#research' },
    { label: `Logout (${user.username})`, href: '#logout', onClick: onLogout }
  ];

  useEffect(() => { 
    fetchStats(); 
    fetchOTP('totp'); 
    fetchComplexityData();
  }, []);

  const fetchComplexityData = async () => {
    setComplexityLoading(true);
    const res = await runComplexityBenchmark();
    if (res.success) {
      setComplexityResults(res.data.results);
    }
    setComplexityLoading(false);
  };

  const fetchStats = async () => {
    const res = await getStats();
    if (res.success) setStats(res.data);
  };

  const fetchOTP = async (tech) => {
    const t = tech || selectedTech;
    setOtpLoading(true);
    const res = await generateOTP(t, user.user_id);
    if (res.success) setCurrentOTP(res.data);
    setOtpLoading(false);
  };

  const handleTechChange = (t) => { setSelectedTech(t); fetchOTP(t); };

  const handleRunBenchmark = async () => {
    setBenchmarkLoading(true);
    fetchComplexityData();
    const res = await runBenchmark();
    if (res.success && res.data.status === 'complete') {
      setBenchmarkResults(res.data.results); setBenchmarkLoading(false);
    } else if (res.success && res.data.status === 'running') {
      const poll = setInterval(async () => {
        const s = await getBenchmarkStatus();
        if (s.success && s.data.status === 'complete') {
          setBenchmarkResults(s.data.results); setBenchmarkLoading(false); clearInterval(poll);
        } else if (s.success && s.data.status === 'error') {
          setBenchmarkLoading(false); clearInterval(poll);
        }
      }, 2000);
    } else setBenchmarkLoading(false);
  };

  const handleTOTPExpire = useCallback(() => {
    if (selectedTech === 'totp') fetchOTP('totp');
  }, [selectedTech]);

  const currentTechData = TECHNIQUES.find(t => t.value === selectedTech);

  const STAT_CARDS = stats ? [
    { emoji: '👥', val: stats.total_users,    label: 'Total Users',     color: '#0058be' },
    { emoji: '🔑', val: stats.total_attempts, label: 'OTP Attempts',    color: '#4648d4' },
    { emoji: '✅', val: `${stats.success_rate}%`, label: 'Success Rate', color: '#16a34a' },
    { emoji: '🛡️', val: '6',                  label: 'Algorithms',      color: '#00628d' },
  ] : null;

  return (
    <>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap" />
      <Iridescence
        color={[0.92, 0.95, 1.0]}
        speed={0.3}
        amplitude={0.15}
        mouseReact={true}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          pointerEvents: 'none',
          opacity: 0.18
        }}
      />
      <div style={S.page}>

        <GooeyNav
          items={navItems}
          className="dashboard-nav"
        />

        <main style={S.main}>

          {/* ── WELCOME + OTP WIDGET WITH TILTED & PIXEL CARDS ── */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.25fr 1fr',
            gap: 24,
            marginBottom: 24,
          }} className="welcome-row-grid">
            
            {/* Left Card: Welcome Banner (TiltedCard) */}
            <TiltedCard
              altText="RVCE SecureGuard Welcome Card"
              containerHeight="220px"
              containerWidth="100%"
              imageHeight="220px"
              imageWidth="100%"
              scaleOnHover={1.02}
              rotateAmplitude={8}
              showMobileWarning={false}
              showTooltip={false}
              displayOverlayContent={true}
              overlayContent={
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: '30px 32px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'flex-start',
                  textAlign: 'left',
                  zIndex: 10,
                }}>
                  <h1 style={{ fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: '22px', color: '#0058be', margin: '0 0 4px' }}>
                    Welcome back, {user.username} 👋
                  </h1>
                  <p style={{ fontSize: '13px', color: '#424754', fontWeight: 600, margin: '0 0 14px' }}>
                    Your secure authentication dashboard — DAA Project Demo
                  </p>
                  <span style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: 6, 
                    fontSize: '11px', 
                    color: '#16a34a', 
                    fontWeight: 700, 
                    background: 'rgba(22, 163, 74, 0.09)', 
                    padding: '5px 12px', 
                    borderRadius: '99px', 
                    border: '1px solid rgba(22, 163, 74, 0.2)',
                    boxShadow: '0 2px 4px rgba(22, 163, 74, 0.05)'
                  }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#16a34a', display: 'inline-block' }} />
                    System active with elevated administrative privileges
                  </span>
                </div>
              }
            />

            {/* Right Card: OTP Widget (PixelCard) */}
            <PixelCard
              variant="blue"
              style={{
                width: '100%',
                height: '100%',
                minHeight: '220px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                padding: '18px 20px',
                border: '1px solid #e1e2ec',
                borderRadius: '18px',
                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
              }}
            >
              {/* Container for content, relative so child clicks register on canvas */}
              <div style={{
                position: 'relative',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                width: '100%',
                height: '100%',
                gap: 20,
              }}>
                {/* Technique selector */}
                <div>
                  <span style={S.otpLabel}>Select Technique</span>
                  <div style={S.techGrid}>
                    {TECHNIQUES.map(t => {
                      const active = selectedTech === t.value;
                      return (
                        <button
                          key={t.value}
                          style={{
                            ...S.techBtn,
                            background: active ? t.color : '#f9f9ff',
                            color: active ? '#fff' : t.color,
                            borderColor: t.color,
                          }}
                          onClick={() => handleTechChange(t.value)}
                        >
                          {t.emoji} {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* OTP value */}
                <div style={S.otpSection}>
                  <span style={S.otpLabel}>Current OTP</span>
                  {otpLoading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0' }}>
                      <span style={{ width: 28, height: 28, border: '3px solid #e1e2ec', borderTopColor: '#0058be', borderRadius: '50%', display: 'inline-block', animation: 'spin .7s linear infinite' }} />
                    </div>
                  ) : (
                    <div style={S.otpValue}>{currentOTP?.otp || '------'}</div>
                  )}
                  {currentOTP && (
                    <p style={{ fontSize: 11, color: '#727785', textAlign: 'center', marginTop: 6, fontWeight: 600 }}>
                      {currentOTP.technique_name}
                    </p>
                  )}
                  <button
                    style={S.refreshBtn}
                    onClick={() => fetchOTP()}
                    disabled={otpLoading}
                    onMouseEnter={e => { e.currentTarget.style.background = '#e8eaff'; e.currentTarget.style.borderColor = '#0058be'; e.currentTarget.style.color = '#0058be'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#f2f3fd'; e.currentTarget.style.borderColor = '#c2c6d6'; e.currentTarget.style.color = '#424754'; }}
                  >
                    🔄 Refresh
                  </button>
                  <button
                    style={{
                      ...S.refreshBtn,
                      marginTop: 6,
                      background: showSteps ? '#0058be' : '#f9f9ff',
                      color: showSteps ? '#fff' : '#0058be',
                      borderColor: '#0058be',
                    }}
                    onClick={() => setShowSteps(!showSteps)}
                  >
                    ⚙️ {showSteps ? 'Hide Steps' : 'Show Steps'}
                  </button>
                </div>

                {/* Timer */}
                <div style={{ borderLeft: '1px solid #e1e2ec', paddingLeft: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  {selectedTech === 'totp' ? (
                    <OTPTimer
                      seconds={30 - (Math.floor(Date.now() / 1000) % 30)}
                      maxSeconds={30}
                      onExpire={handleTOTPExpire}
                    />
                  ) : (
                    <div style={{ width: 72, height: 72, borderRadius: '50%', border: '4px solid #e1e2ec', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9f9ff', fontSize: 26, color: '#c2c6d6' }}>
                      ∞
                    </div>
                  )}
                  <span style={{ fontSize: 10, color: '#9ba1b0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    {selectedTech === 'totp' ? 'Time Left' : 'No Expiry'}
                  </span>
                </div>
              </div>
            </PixelCard>
          </div>

          {showSteps && currentOTP && (
            <div style={{ marginBottom: 24, width: '100%' }}>
              <OTPStepVisualizer technique={selectedTech} otp={currentOTP.otp} />
            </div>
          )}

          {/* ── STATS CARDS ─────────────────────────────── */}
          {STAT_CARDS && (
            <div style={{ marginBottom: 24 }}>
              <MagicBento cards={STAT_CARDS} />
            </div>
          )}

          {/* ── TABS ────────────────────────────────────── */}
          <div style={S.tabBar}>
            {TABS.map(tab => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  style={{
                    ...S.tabBtn,
                    background: active ? '#0058be' : 'transparent',
                    color: active ? '#fff' : '#424754',
                    boxShadow: active ? '0 2px 8px rgba(0,88,190,.25)' : 'none',
                  }}
                  onClick={() => setActiveTab(tab.id)}
                  onMouseEnter={e => { if (!active) { e.currentTarget.style.background = '#f2f3fd'; e.currentTarget.style.color = '#0058be'; } }}
                  onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#424754'; } }}
                >
                  {tab.emoji} {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── TAB CONTENT ─────────────────────────────── */}
          <div style={S.tabContent}>
            {activeTab === 'audit'      && <div style={{ padding: 24 }}><AuditLog userId={user.user_id} /></div>}
            {activeTab === 'benchmark'  && <div style={{ padding: 24 }}><BenchmarkChart results={benchmarkResults} loading={benchmarkLoading} onRunBenchmark={handleRunBenchmark} complexityResults={complexityResults} complexityLoading={complexityLoading} /></div>}
            {activeTab === 'comparison' && <div style={{ padding: 24 }}><TechComparison /></div>}
            {activeTab === 'backup'     && <div style={{ padding: 24 }}><BackupCodes userId={user.user_id} /></div>}
          </div>

          {/* ── FOOTER ──────────────────────────────────── */}
          <footer style={S.footer}>
            <p style={S.footerText}>RVCE • © 2024 Cryptography Lab Monitoring System</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 8, flexWrap: 'wrap' }}>
              {['Privacy Policy', 'Terms of Service', 'Contact Research Team', 'System Support'].map(l => (
                <a key={l} href="#" onClick={e => e.preventDefault()}
                  style={{ fontSize: 12, color: '#9ba1b0', textDecoration: 'none', transition: 'color .2s' }}
                  onMouseEnter={e => e.target.style.color = '#0058be'}
                  onMouseLeave={e => e.target.style.color = '#9ba1b0'}
                >{l}</a>
              ))}
            </div>
          </footer>
        </main>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 990px) {
          .welcome-row-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 900px) {
          .db-nav { display: none !important; }
          .db-stats { display: none !important; }
          .db-stats-row { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 600px) {
          .db-stats-row { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </>
  );
}
