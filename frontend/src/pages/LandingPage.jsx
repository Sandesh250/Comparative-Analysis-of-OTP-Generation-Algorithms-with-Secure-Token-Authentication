import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import LetterGlitch from '../components/LetterGlitch';
import FlyingPosters from '../components/FlyingPosters';
import CircularGallery from '../components/CircularGallery';
import GooeyNav from '../components/GooeyNav';
import logo from '../assets/logo.svg';

// Import posters
import totpImg from '../assets/posters/totp.svg';
import hotpImg from '../assets/posters/hotp.svg';
import mathImg from '../assets/posters/math.svg';
import sha256Img from '../assets/posters/sha256.svg';
import skeyImg from '../assets/posters/skey.svg';
import randomImg from '../assets/posters/random.svg';

// Import features
import featRealtime from '../assets/features/realtime.svg';
import featBenchmark from '../assets/features/benchmark.svg';
import featSecurity from '../assets/features/security.svg';
import featAudit from '../assets/features/audit.svg';
import featBackup from '../assets/features/backup.svg';
import featJwt from '../assets/features/jwt.svg';

/* ─────────────────────────────────────────────
   RVCE SecureGuard — Landing Page
   All styles are self-contained (no Tailwind/
   global CSS conflicts possible).
───────────────────────────────────────────── */

const S = {
  /* Layout */
  page: { minHeight: '100vh', background: '#f9f9ff', fontFamily: "'Inter', sans-serif", color: '#191b23', overflowX: 'hidden' },
  container: { maxWidth: 1200, margin: '0 auto', padding: '0 24px' },

  /* Navbar */
  navbar: { position: 'sticky', top: 0, zIndex: 999, background: '#fff', borderBottom: '1px solid #c2c6d6', boxShadow: '0 1px 4px rgba(0,0,0,.06)' },
  navInner: { maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 },
  navBrand: { fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 20, color: '#0058be', whiteSpace: 'nowrap' },
  navLinks: { display: 'flex', alignItems: 'center', gap: 40 },
  navLink: { fontSize: 14, fontWeight: 500, color: '#424754', textDecoration: 'none', cursor: 'pointer', transition: 'color .2s', border: 'none', background: 'none', padding: 0 },
  navLinkActive: { fontSize: 14, fontWeight: 700, color: '#0058be', textDecoration: 'none', paddingBottom: 2, borderBottom: '2px solid #0058be', cursor: 'pointer' },
  navRight: { display: 'flex', alignItems: 'center', gap: 12 },
  loginBtn: { background: '#0058be', color: '#fff', fontWeight: 700, fontSize: 14, padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer', transition: 'background .2s' },

  /* Hero */
  hero: { minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', position: 'relative', overflow: 'hidden', padding: '60px 24px' },
  heroBg: { position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #eef5ff 0%, #e8eaff 100%)', zIndex: 0 },
  heroContent: { position: 'relative', zIndex: 1, maxWidth: 760, margin: '0 auto' },
  heroIcon: { width: 80, height: 80, borderRadius: '50%', background: 'rgba(0,88,190,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: 36 },
  heroTitle: { fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', lineHeight: 1.15, color: '#0058be', letterSpacing: '-0.02em', margin: '0 0 20px', whiteSpace: 'normal', wordBreak: 'keep-all' },
  heroSub: { fontSize: 18, lineHeight: 1.7, color: '#424754', maxWidth: 580, margin: '0 auto 36px' },
  heroBtns: { display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' },
  btnPrimary: { background: 'linear-gradient(135deg,#0058be,#4648d4)', color: '#fff', fontWeight: 700, fontSize: 15, padding: '14px 32px', borderRadius: 10, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'transform .2s, box-shadow .2s' },
  btnSecondary: { background: 'rgba(255,255,255,.7)', border: '1px solid #c2c6d6', color: '#191b23', fontWeight: 700, fontSize: 15, padding: '14px 32px', borderRadius: 10, cursor: 'pointer', backdropFilter: 'blur(8px)', transition: 'background .2s', textDecoration: 'none', display: 'flex', alignItems: 'center' },
  scrollArrow: { position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)', fontSize: 32, color: '#0058be', opacity: .45, zIndex: 1 },

  /* Section */
  section: { padding: '88px 24px' },

  /* Research */
  researchWrap: { maxWidth: 840, margin: '0 auto' },
  researchLabel: { fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#0058be', marginBottom: 16 },
  researchText: { fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 'clamp(1.4rem, 2.8vw, 2rem)', lineHeight: 1.45, color: '#191b23' },

  /* ScrollStack */
  stackSection: { background: '#f2f3fd', padding: '80px 0' },
  stackSectionHead: { textAlign: 'center', marginBottom: 56, padding: '0 24px' },
  stackTitle: { fontFamily: "'Geist', sans-serif", fontWeight: 600, fontSize: 28, color: '#191b23', marginBottom: 8 },
  stackSub: { fontSize: 15, color: '#424754', maxWidth: 500, margin: '0 auto' },
  stackOuter: { maxWidth: 960, margin: '0 auto', padding: '0 24px' },
  stickyItem: { position: 'sticky', top: '10vh', height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', willChange: 'transform,opacity' },
  algoCard: { width: '100%', background: '#fff', borderRadius: 20, boxShadow: '0 8px 40px rgba(0,0,0,.08)', border: '1px solid #e1e2ec', borderLeft: '8px solid #0058be', display: 'flex', overflow: 'hidden', minHeight: 380 },
  algoLeft: { width: '40%', flexShrink: 0, padding: '28px 28px', background: '#fafbff', borderRight: '1px solid #e1e2ec' },
  algoBadge: { display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '4px 10px', borderRadius: 6, marginBottom: 12 },
  algoName: { fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 30, marginBottom: 8, color: '#191b23' },
  algoDesc: { fontSize: 14, color: '#424754', marginBottom: 14, lineHeight: 1.6 },
  algoCode: { background: '#ecedf7', borderRadius: 8, padding: '10px 14px', fontFamily: "'JetBrains Mono', monospace", fontSize: 13, overflowX: 'auto' },
  algoRight: { flex: 1, padding: '28px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  barLabel: { display: 'flex', justifyContent: 'space-between', marginBottom: 4 },
  barLabelText: { fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#424754' },
  barTrack: { width: '100%', height: 7, background: '#e1e2ec', borderRadius: 99, overflow: 'hidden', marginBottom: 16 },
  prosConsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 4 },
  pcLabel: { fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 },
  pcList: { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 },
  pcItem: { display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 13, color: '#191b23', lineHeight: 1.4 },
  pcDot: { width: 16, height: 16, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0, marginTop: 1 },

  /* Features */
  featSection: { padding: '88px 24px', background: '#fff' },
  featHead: { textAlign: 'center', marginBottom: 52 },
  featTitle: { fontFamily: "'Geist', sans-serif", fontWeight: 600, fontSize: 28, color: '#191b23', marginBottom: 8 },
  featSub: { fontSize: 15, color: '#424754' },
  featGrid: { maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 },
  featCard: { background: '#f9f9ff', border: '1px solid #e1e2ec', borderRadius: 16, padding: '28px 24px', transition: 'transform .25s, box-shadow .25s, border-color .25s', cursor: 'default' },
  featIcon: { fontSize: 28, color: '#0058be', marginBottom: 14, display: 'block' },
  featName: { fontFamily: "'Geist', sans-serif", fontWeight: 600, fontSize: 17, marginBottom: 8, color: '#191b23' },
  featDesc: { fontSize: 14, color: '#424754', lineHeight: 1.6 },

  /* CTA */
  ctaSection: { padding: '88px 24px', background: '#f2f3fd' },
  ctaBox: { maxWidth: 1160, margin: '0 auto', borderRadius: 28, overflow: 'hidden', position: 'relative', boxShadow: '0 20px 60px rgba(0,88,190,.25)' },
  ctaBg: { position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #0058be 0%, #4648d4 100%)', zIndex: 1 },
  ctaImg: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: .18, zIndex: 2 },
  ctaContent: { position: 'relative', zIndex: 3, padding: '72px 64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40, flexWrap: 'wrap' },
  ctaTitle: { fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', color: '#fff', marginBottom: 12, whiteSpace: 'normal' },
  ctaDesc: { fontSize: 16, color: 'rgba(255,255,255,.8)', lineHeight: 1.7, maxWidth: 480 },
  ctaBtn: { background: '#fff', color: '#0058be', fontWeight: 700, fontSize: 15, padding: '16px 36px', borderRadius: 12, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', transition: 'transform .2s, box-shadow .2s', flexShrink: 0 },

  /* Footer */
  footer: { background: '#fff', borderTop: '1px solid #e1e2ec', padding: '28px 24px' },
  footInner: { maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 },
  footBrand: { fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 18, color: '#0058be' },
  footLinks: { display: 'flex', gap: 28, flexWrap: 'wrap', justifyContent: 'center' },
  footLink: { fontSize: 13, color: '#424754', textDecoration: 'none', transition: 'color .2s' },
  footCopy: { fontSize: 13, color: '#727785' },
};

/* ── Algorithm data ─────────────────────────────── */
const ALGOS = [
  {
    badge: 'Standard · RFC 6238', badgeColor: '#0058be', badgeBg: 'rgba(0,88,190,.1)',
    accent: '#0058be', border: '#0058be',
    title: 'TOTP', desc: 'Time-based One-Time Password.',
    code: 'HOTP(K, T) where T = floor((now - T0) / X)',
    sec: 95, spd: 88,
    pros: ['No counter sync needed', 'Industry standard'],
    cons: ['Requires precise clock', 'Time drift sensitivity'],
  },
  {
    badge: 'RFC 4226', badgeColor: '#4648d4', badgeBg: 'rgba(70,72,212,.1)',
    accent: '#4648d4', border: '#4648d4',
    title: 'HOTP', desc: 'HMAC-based One-Time Password.',
    code: 'Truncate(HMAC-SHA-1(K, C))',
    sec: 90, spd: 92,
    pros: ['Event-based trigger', 'No clock dependency'],
    cons: ['Counter desync risks', 'Static secret storage'],
  },
  {
    badge: 'Legacy Baseline', badgeColor: '#ba1a1a', badgeBg: 'rgba(186,26,26,.1)',
    accent: '#ba1a1a', border: '#ba1a1a',
    title: 'Modulo Math', desc: 'Arithmetic sequence generator.',
    code: '(Seed × Multiplier + Offset) % 10^6',
    sec: 45, spd: 99,
    pros: ['Extremely fast', 'Simple educational logic'],
    cons: ['Low entropy', 'Vulnerable to patterns'],
  },
  {
    badge: 'High Security', badgeColor: '#00628d', badgeBg: 'rgba(0,98,141,.1)',
    accent: '#00628d', border: '#00628d',
    title: 'SHA-256 Chain', desc: 'Iterative hash sequencing.',
    code: 'Hash(Hash(Seed + Nonce))',
    sec: 98, spd: 75,
    pros: ['High collision resistance', 'Forward secrecy'],
    cons: ['Computation heavy', 'Overkill for mobile'],
  },
  {
    badge: 'Classic Bellcore', badgeColor: '#92400e', badgeBg: '#fef3c7',
    accent: '#b45309', border: '#d97706',
    title: 'S/KEY', desc: 'Reverse hash iteration.',
    code: 'P_n = H(P_(n-1))',
    sec: 85, spd: 80,
    pros: ['One-time seed safety', 'Proven classic tech'],
    cons: ['Finite list of codes', 'Needs periodic re-seed'],
  },
  {
    badge: 'Entropy-Based', badgeColor: '#3730a3', badgeBg: '#ede9fe',
    accent: '#4338ca', border: '#4f46e5',
    title: 'PRNG Tokens', desc: 'OS-level random generation.',
    code: 'crypto.getRandomValues(buffer)',
    sec: 92, spd: 95,
    pros: ['Hardware entropy source', 'Instant generation'],
    cons: ['Hard to replicate/test', 'Platform dependent'],
  },
];

const FEATURES = [
  { emoji: '⚡', title: 'Real-time OTP', desc: 'Live visualizers for token expiration and rotation cycles across all algorithms.' },
  { emoji: '📊', title: 'Live Benchmarking', desc: 'Measure execution time, memory overhead, and computational complexity in real-time.' },
  { emoji: '🛡️', title: 'Security Analysis', desc: 'In-depth vulnerability scoring based on bit-entropy and brute-force resistance.' },
  { emoji: '📋', title: 'Audit Logs', desc: 'Trace every generation step from seeding to final token output for forensic study.' },
  { emoji: '🔑', title: 'Backup Codes', desc: 'Deterministic recovery key systems using hierarchical deterministic (HD) wallet logic.' },
  { emoji: '🪙', title: 'JWT Authentication', desc: 'Seamless integration with JSON Web Tokens for cross-platform secure identity.' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const decryptRef = useRef(null);

  /* Lenis smooth scroll */
  useEffect(() => {
    let lenis, rafId;
    import('lenis').then(({ default: Lenis }) => {
      lenis = new Lenis({ lerp: 0.075 });
      const raf = t => { lenis.raf(t); rafId = requestAnimationFrame(raf); };
      rafId = requestAnimationFrame(raf);
    });
    return () => { cancelAnimationFrame(rafId); lenis?.destroy(); };
  }, []);

  /* Hash scroll handler for external links/redirects */
  useEffect(() => {
    const handleHashScroll = () => {
      const hash = window.location.hash;
      if (hash) {
        const id = hash.replace('#', '');
        const el = document.getElementById(id);
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: 'smooth' });
          }, 350); // wait for Lenis scroll / render cycle
        }
      }
    };

    handleHashScroll();
    window.addEventListener('hashchange', handleHashScroll);
    return () => window.removeEventListener('hashchange', handleHashScroll);
  }, []);



  /* Decrypt hero title */
  useEffect(() => {
    const el = decryptRef.current;
    if (!el) return;
    const TEXT = 'Secure Authentication Reimagined';
    const POOL = 'ABCDEF0123456789!@#$%^&*()_+';
    let iter = 0, rafId, tid;
    const run = () => {
      if (!el) return;
      el.textContent = TEXT.split('').map((c, i) => {
        if (i < iter) return TEXT[i];
        if (c === ' ') return ' ';
        return POOL[Math.floor(Math.random() * POOL.length)];
      }).join('');
      if (iter < TEXT.length) { iter += 1 / 3; rafId = requestAnimationFrame(run); }
    };
    tid = setTimeout(() => { rafId = requestAnimationFrame(run); }, 500);
    return () => { clearTimeout(tid); cancelAnimationFrame(rafId); };
  }, []);

  /* Bounce arrow animation */

  useEffect(() => {
    const el = document.getElementById('scroll-arrow');
    if (!el) return;
    let up = false;
    const tick = () => {
      el.style.transform = `translateX(-50%) translateY(${up ? -10 : 0}px)`;
      up = !up;
    };
    const id = setInterval(tick, 700);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      {/* Load fonts once */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Geist:wght@600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap"
      />

      <div style={S.page}>

        {/* ── GOOEY NAVBAR ────────────────────────── */}
        <GooeyNav
          items={[
            { label: 'Algorithms', href: '#algorithms' },
            { label: 'Features', href: '#features' },
            { label: 'Documentation', href: '/documentation' },
            { label: 'Dashboard', href: '/dashboard' }
          ]}
        />

        {/* ── HERO ────────────────────────────────── */}
        <section style={S.hero} id="hero">
          <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
            <LetterGlitch
              glitchSpeed={50}
              centerVignette={false}
              outerVignette={false}
              smooth={true}
              glitchColors={['#0058be', '#4648d4', '#61dca3']}
              backgroundColor="transparent"
            />
          </div>
          <div style={S.heroContent}>
            <div style={S.heroIcon}>🔒</div>
            <h1 ref={decryptRef} style={S.heroTitle}>
              Secure Authentication Reimagined
            </h1>
            <p style={S.heroSub}>
              Comparative Analysis of 6 OTP Generation Algorithms built for the next generation of cryptographic security education.
            </p>
            <div style={S.heroBtns}>
              <button
                style={S.btnPrimary}
                onClick={() => navigate('/register')}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,88,190,.4)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
              >
                Get Started →
              </button>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                style={S.btnSecondary}
                onMouseEnter={e => e.currentTarget.style.background = '#fff'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,.7)'}
              >
                View on GitHub
              </a>
            </div>
          </div>
          <div id="scroll-arrow" style={{ ...S.scrollArrow, transition: 'transform .7s ease-in-out' }}>⌄</div>
        </section>

        {/* ── RESEARCH ────────────────────────────── */}
        <section id="research" style={{ ...S.section, background: '#fff' }}>
          <div style={{ ...S.container, ...S.researchWrap }}>
            <p style={S.researchLabel}>The Research</p>
            <p style={S.researchText}>
              An educational demonstration of how one-time passwords work across six different cryptographic techniques — from simple modulo arithmetic to HMAC-SHA256 hash chains — with live benchmarking and security analysis.
            </p>
          </div>
        </section>

        {/* ── CRYPTOGRAPHIC ENGINES (FLYING POSTERS) ── */}
        <section style={S.stackSection} id="algorithms">
          <div style={S.stackSectionHead}>
            <h2 style={S.stackTitle}>Cryptographic Engines</h2>
            <p style={S.stackSub}>Explore the underlying logic of various OTP implementations in our interactive laboratory.</p>
          </div>
          <div style={{ height: '600px', position: 'relative', margin: '0 auto', maxWidth: '960px', width: '100%', borderRadius: '24px', overflow: 'hidden' }}>
            <FlyingPosters
              items={[totpImg, hotpImg, mathImg, sha256Img, skeyImg, randomImg]}
              planeWidth={340}
              planeHeight={340}
              distortion={3.2}
              scrollEase={0.02}
            />
          </div>
        </section>

        {/* ── FEATURES ────────────────────────────── */}
        <section id="features" style={S.featSection}>
          <div style={S.featHead}>
            <h2 style={S.featTitle}>Everything You Need</h2>
            <p style={S.featSub}>A complete suite of tools for security research and education.</p>
          </div>
          <div style={{ height: '550px', position: 'relative', width: '100%', cursor: 'grab' }}>
            <CircularGallery
              items={[
                { image: featRealtime, text: 'Real-time OTP' },
                { image: featBenchmark, text: 'Live Benchmarks' },
                { image: featSecurity, text: 'Security Analysis' },
                { image: featAudit, text: 'Audit Trails' },
                { image: featBackup, text: 'Backup Codes' },
                { image: featJwt, text: 'JWT Verification' }
              ]}
              bend={3.5}
              textColor="#0058be"
              borderRadius={0.06}
              scrollEase={0.03}
              scrollSpeed={2}
            />
          </div>
        </section>

        {/* ── CTA ─────────────────────────────────── */}
        <section id="dashboard" style={S.ctaSection}>
          <div style={S.ctaBox}>
            <div style={S.ctaBg} />
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBNU_6vVdzNcQEyTVatbJ9rCPDoM8rwN_QLs2JJY1XspQL6lQkXVQZcrWd5ZHVJeus_B-bBFe0p1IwJ2Npl15j9PNDgASnKJ_7ZF_R0lqd0IGeNBgT8ZXCTxwpeFm2choISMiDgfMfU-bO0gy13igIk-YGYtFwj5uRJ-q5In0gfDi5FlvYQIyW8P0vp6jTxT0GFFCCKWqr043RzKvP6mFFxlAE4ZbHWlPg6BUPrZJUlMVjZi9MkAsjgyih-keASuRB2W7CY_6hRNmV6"
              alt="Server room"
              style={S.ctaImg}
            />
            <div style={S.ctaContent}>
              <div style={{ flex: 1, minWidth: 280 }}>
                <h2 style={S.ctaTitle}>Ready to test the algorithms?</h2>
                <p style={S.ctaDesc}>
                  Access the full interactive laboratory and start benchmarking your security protocols today.
                </p>
              </div>
              <button
                style={S.ctaBtn}
                onClick={() => navigate('/login')}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
              >
                Launch Demo 🚀
              </button>
            </div>
          </div>
        </section>

        {/* ── FOOTER ──────────────────────────────── */}
        <footer style={S.footer}>
          <div style={S.footInner}>
            <span style={S.footBrand}>RVCE Cryptography Lab</span>
            <div style={S.footLinks}>
              {['Privacy Policy', 'Terms of Service', 'Contact Research Team', 'Institutional Access'].map(l => (
                <a key={l} href="#" onClick={e => e.preventDefault()} style={S.footLink}
                  onMouseEnter={e => e.target.style.color = '#0058be'}
                  onMouseLeave={e => e.target.style.color = '#424754'}
                >
                  {l}
                </a>
              ))}
            </div>
            <span style={S.footCopy}>© 2026 RVCE Cryptography Lab</span>
          </div>
        </footer>
      </div>
    </>
  );
}
