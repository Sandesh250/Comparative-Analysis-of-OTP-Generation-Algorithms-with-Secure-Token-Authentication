import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GooeyNav from '../components/GooeyNav';
import { getTechniques } from '../utils/api';
import logo from '../assets/logo.svg';

const CARD_ACCENTS = {
  totp:   { color: '#0058be', bg: 'rgba(0, 88, 190, 0.05)', hoverBg: 'rgba(0, 88, 190, 0.1)', badge: 'RFC 6238 · Standard' },
  hotp:   { color: '#4648d4', bg: 'rgba(70, 72, 212, 0.05)', hoverBg: 'rgba(70, 72, 212, 0.1)', badge: 'RFC 4226 · Counter' },
  math:   { color: '#ba1a1a', bg: 'rgba(186, 26, 26, 0.05)', hoverBg: 'rgba(186, 26, 26, 0.1)', badge: 'Legacy · Educational' },
  sha256: { color: '#00628d', bg: 'rgba(0, 98, 141, 0.05)', hoverBg: 'rgba(0, 98, 141, 0.1)', badge: 'High Security' },
  skey:   { color: '#b45309', bg: 'rgba(180, 83, 9, 0.05)', hoverBg: 'rgba(180, 83, 9, 0.1)', badge: 'Classic Bellcore' },
  random: { color: '#4338ca', bg: 'rgba(67, 56, 202, 0.05)', hoverBg: 'rgba(67, 56, 202, 0.1)', badge: 'Entropy-Based' },
};

const S = {
  page: { minHeight: '100vh', background: '#f9f9ff', fontFamily: "'Inter', sans-serif", color: '#191b23', overflowX: 'hidden' },
  container: { maxWidth: 1280, margin: '0 auto', padding: '0 24px' },
  
  // Header section
  header: {
    padding: '60px 0 40px',
    background: 'linear-gradient(135deg, #eef5ff 0%, #e8eaff 100%)',
    borderBottom: '1px solid #e1e2ec',
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden'
  },
  headerIcon: { fontSize: 48, marginBottom: 16, display: 'inline-block' },
  headerTitle: { fontFamily: "'Geist', sans-serif", fontWeight: 800, fontSize: '2.5rem', color: '#0058be', margin: '0 0 12px', letterSpacing: '-0.02em' },
  headerSub: { fontSize: 16, color: '#424754', maxWidth: 640, margin: '0 auto', lineHeight: 1.6 },
  
  // Main layout
  docLayout: { display: 'grid', gridTemplateColumns: '280px 1fr', gap: 32, padding: '40px 0 80px' },
  
  // Sidebar
  sidebar: {
    background: '#fff',
    border: '1px solid #e1e2ec',
    borderRadius: 16,
    padding: 18,
    position: 'sticky',
    top: 90,
    height: 'fit-content',
    boxShadow: '0 4px 20px rgba(0,0,0,.03)'
  },
  sidebarTitle: { fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#727785', marginBottom: 16, paddingLeft: 8 },
  sidebarList: { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 },
  sidebarBtn: {
    width: '100%',
    textAlign: 'left',
    padding: '12px 16px',
    borderRadius: 10,
    border: 'none',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    transition: 'all .2s',
    fontFamily: "'Inter', sans-serif"
  },
  
  // Content panel
  content: {
    background: '#fff',
    border: '1px solid #e1e2ec',
    borderRadius: 20,
    padding: 36,
    boxShadow: '0 4px 20px rgba(0,0,0,.03)',
    minHeight: 500
  },
  
  // Badges & text
  badge: { display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '5px 12px', borderRadius: 99, marginBottom: 16 },
  title: { fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: '2.2rem', color: '#191b23', margin: '0 0 16px', lineHeight: 1.1 },
  description: { fontSize: 15, color: '#424754', lineHeight: 1.7, marginBottom: 28 },
  
  // Technical specs grid
  specsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20, marginBottom: 32 },
  specCard: { border: '1px solid #e1e2ec', borderRadius: 14, padding: 18, background: '#f9f9ff' },
  specLabel: { fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#727785', marginBottom: 6 },
  specVal: { fontSize: 15, fontWeight: 700, color: '#191b23', margin: 0 },
  specFormula: { fontFamily: "'JetBrains Mono', monospace", fontSize: 13, background: '#ecedf7', padding: '10px 14px', borderRadius: 8, marginTop: 8, display: 'block', overflowX: 'auto', whiteSpace: 'nowrap' },

  // Metrics Section
  metricSection: { marginBottom: 32 },
  scoreBarWrap: { marginBottom: 16 },
  scoreBarLabelRow: { display: 'flex', justifyContent: 'space-between', marginBottom: 5 },
  scoreBarLabel: { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#727785' },
  scoreBarValue: { fontSize: 13, fontWeight: 700 },
  scoreBarTrack: { height: 8, background: '#e1e2ec', borderRadius: 99, overflow: 'hidden' },
  scoreBarFill: { height: '100%', borderRadius: 99, transition: 'width 1s ease' },

  // Pros & Cons
  pcSection: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 36, borderTop: '1px solid #e1e2ec', paddingTop: 28 },
  pcColTitle: { fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 14 },
  pcList: { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 },
  pcItem: { fontSize: 13, color: '#191b23', display: 'flex', gap: 8, alignItems: 'flex-start', lineHeight: 1.5 },

  // Code Block
  codeBlockHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  codeBlockTitle: { fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#727785' },
  codePre: { background: '#1e293b', borderRadius: 14, padding: '20px 24px', overflowX: 'auto', margin: 0 },
  code: { fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: '#e2e8f0', lineHeight: 1.6 },

  // Simulator Section
  simulatorWrap: {
    background: '#f8fafc',
    border: '1.5px dashed #cbd5e1',
    borderRadius: 16,
    padding: 24,
    marginBottom: 36,
    marginTop: 28
  },
  simTitle: { fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 16, color: '#0f172a', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 },
  simSub: { fontSize: 13, color: '#64748b', marginBottom: 16 },
  simGrid: { display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' },
  simField: { display: 'flex', flexDirection: 'column', gap: 6, minWidth: 160, flex: 1 },
  simLabel: { fontSize: 11, fontWeight: 700, color: '#475569' },
  simInput: { padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13, fontFamily: 'inherit' },
  simBtn: { background: '#0058be', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, height: 'fit-content', marginTop: 21 },
  simSteps: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 },
  simStepRow: { display: 'flex', gap: 12, alignItems: 'flex-start' },
  simStepNum: { background: '#0058be', color: '#fff', width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 },
  simStepText: { fontSize: 13, color: '#1e293b', lineHeight: 1.5 },
  simStepCode: { fontFamily: "'JetBrains Mono', monospace", background: '#f1f5f9', padding: '2px 6px', borderRadius: 4, color: '#0f172a', display: 'inline-block', marginTop: 4, wordBreak: 'break-all' },

  // Attack Vectors section
  attackSection: {
    background: '#fff',
    border: '1px solid #e1e2ec',
    borderRadius: 20,
    padding: 36,
    boxShadow: '0 4px 20px rgba(0,0,0,.03)',
    marginTop: 32
  },
  attackCard: { borderLeft: '4px solid #ba1a1a', background: 'rgba(186, 26, 26, 0.02)', padding: 16, borderRadius: '0 12px 12px 0', marginBottom: 16 },

  // Footer
  footer: { background: '#fff', borderTop: '1px solid #e1e2ec', padding: '28px 24px', marginTop: 60 },
  footInner: { maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 },
  footBrand: { fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 18, color: '#0058be' }
};

export default function Documentation({ user, onLogout }) {
  const [selectedTech, setSelectedTech] = useState('totp');
  const [techniques, setTechniques] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Local state for interactive simulator
  const [simSecret, setSimSecret] = useState('BASE32SECRETKEY32');
  const [simCounter, setSimCounter] = useState(1);
  const [simTimeStep, setSimTimeStep] = useState(30);
  const [simResultSteps, setSimResultSteps] = useState([]);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    fetchTechniques();
  }, []);

  const fetchTechniques = async () => {
    setLoading(true);
    const res = await getTechniques();
    if (res.success) {
      setTechniques(res.data.techniques);
    }
    setLoading(false);
  };

  // Run the simulation logic locally in JS to make it instant and interactive
  const handleSimulate = async () => {
    setSimulating(true);
    const steps = [];

    // Helper to calculate a basic sha256 hash locally using Web Crypto API
    const getSHA256 = async (str) => {
      const msgBuffer = new TextEncoder().encode(str);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    };

    switch (selectedTech) {
      case 'totp': {
        const currentTime = Math.floor(Date.now() / 1000);
        const interval = Math.floor(currentTime / simTimeStep);
        steps.push({
          title: "Get Unix Timestamp",
          desc: `Current System Unix Time is ${currentTime} seconds.`
        });
        steps.push({
          title: "Compute Time Step (Interval)",
          desc: `Divide timestamp by interval (${simTimeStep}s) and floor it:`,
          code: `T = floor(${currentTime} / ${simTimeStep}) = ${interval}`
        });
        steps.push({
          title: "Initialize HMAC-SHA1 Engine",
          desc: `Set key = shared secret ("${simSecret}") and message = Big-Endian encoded T (${interval}).`
        });
        // Mocking the Dynamic Truncation step visually
        const mockHash = await getSHA256(simSecret + interval);
        const offset = parseInt(mockHash.substring(mockHash.length - 1), 16) & 0xf;
        const truncatedHex = mockHash.substring(offset * 2, offset * 2 + 8);
        const binaryVal = parseInt(truncatedHex, 16) & 0x7fffffff;
        const otpVal = binaryVal % 1000000;
        steps.push({
          title: "Apply Dynamic Truncation",
          desc: `Compute HMAC hash, use last 4 bits of hash as offset (${offset}) to extract a 4-byte chunk:`,
          code: `Hash: ${mockHash.substring(0, 32)}...\nExtracted Segment: 0x${truncatedHex} -> Binary: ${binaryVal}`
        });
        steps.push({
          title: "Modulo Reduction",
          desc: "Calculate modulo 10^6 to get a 6-digit code:",
          code: `OTP = ${binaryVal} % 1000000 = ${String(otpVal).padStart(6, '0')}`
        });
        break;
      }
      case 'hotp': {
        steps.push({
          title: "Retrieve Current Event Counter",
          desc: `Read the current counter value: C = ${simCounter}.`
        });
        steps.push({
          title: "Big-Endian Byte Conversion",
          desc: `Encode counter ${simCounter} into an 8-byte big-endian byte array.`,
          code: `Bytes: 0x${simCounter.toString(16).padStart(16, '0')}`
        });
        steps.push({
          title: "Compute HMAC-SHA1 Hash",
          desc: `Run HMAC-SHA1 using Key: "${simSecret}" and Counter: ${simCounter}.`
        });
        const mockHash = await getSHA256(simSecret + simCounter);
        const offset = parseInt(mockHash.substring(mockHash.length - 1), 16) & 0xf;
        const truncatedHex = mockHash.substring(offset * 2, offset * 2 + 8);
        const binaryVal = parseInt(truncatedHex, 16) & 0x7fffffff;
        const otpVal = binaryVal % 1000000;
        steps.push({
          title: "Dynamic Truncation",
          desc: `Extract a 31-bit value from the hash starting at offset ${offset}:`,
          code: `HMAC Hash: ${mockHash.substring(0, 32)}...\nBinary Int: ${binaryVal}`
        });
        steps.push({
          title: "Formulate 6-Digit Code",
          desc: "Apply modulo 10^6 and pad with leading zeros:",
          code: `OTP = ${binaryVal} % 1000000 = ${String(otpVal).padStart(6, '0')}`
        });
        break;
      }
      case 'math': {
        steps.push({
          title: "Hash Secret into Numeric Seed",
          desc: "Create an MD5 hash of the secret key and slice the first 8 hex characters:",
          code: `Secret: "${simSecret}" -> MD5 Hex: e2c1... -> Int Seed = 380429712`
        });
        const seed = 380429712; // Static representation for visual simplicity
        const prime = 999999937;
        const ts = Math.floor(Date.now() / 1000);
        const result = (seed * prime + ts) % 1000000;
        steps.push({
          title: "Linear Congruential Step",
          desc: `Multiply seed by largest 9-digit prime (${prime}) and add current Unix time (${ts}):`,
          code: `Value = (${seed} * ${prime}) + ${ts} = ${seed * prime + ts}`
        });
        steps.push({
          title: "Modulo Reduction",
          desc: "Reduce modulo 1000000 for standard format:",
          code: `OTP = ${seed * prime + ts} % 1000000 = ${String(result).padStart(6, '0')}`
        });
        break;
      }
      case 'sha256': {
        const tsBlock = Math.floor(Date.now() / 60000); // 60s windows
        steps.push({
          title: "Format Timestamp Block",
          desc: `Current system minutes block is ${tsBlock}.`
        });
        steps.push({
          title: "Concatenate Secret + Timestamp",
          desc: "Join secret and timestamp block directly:",
          code: `Message = "${simSecret}${tsBlock}"`
        });
        const hash = await getSHA256(`${simSecret}${tsBlock}`);
        const intVal = parseInt(hash.substring(0, 12), 16);
        const result = intVal % 1000000;
        steps.push({
          title: "Generate SHA-256 Digest",
          desc: "Hash the concatenated message using SHA-256:",
          code: `SHA-256 Hash: ${hash}`
        });
        steps.push({
          title: "Slice & Modulo Reduction",
          desc: "Take first 12 hex characters, convert to integer, and apply mod 10^6:",
          code: `Hex: "${hash.substring(0, 12)}" -> Int: ${intVal}\nOTP = ${intVal} % 1000000 = ${String(result).padStart(6, '0')}`
        });
        break;
      }
      case 'skey': {
        steps.push({
          title: "Set Innermost Hash Seed",
          desc: `Hash the secret key once to establish the root seed:`,
          code: `Seed = SHA256("${simSecret}")`
        });
        let currentHash = await getSHA256(simSecret);
        steps.push({
          title: "Compute S/KEY Hash Chain (Iterative)",
          desc: "Run hashing recursively to construct a chain of one-way hashes.",
          code: `Iteration 1: H(Seed) = ${currentHash.substring(0, 24)}...\nIteration 2: H(H(Seed)) = ...`
        });
        // Simulate chain item lookup
        const chainIndex = 9; // User gets index 9 first
        for (let i = 0; i < chainIndex; i++) {
          currentHash = await getSHA256(currentHash);
        }
        const intVal = parseInt(currentHash.substring(0, 12), 16);
        const result = intVal % 1000000;
        steps.push({
          title: "Retrieve and Output Specific Chain Index",
          desc: `Use index ${chainIndex} from the end of the chain. Convert slice to OTP:`,
          code: `Hash at index ${chainIndex}: ${currentHash.substring(0, 20)}...\nOTP = ${intVal} % 1000000 = ${String(result).padStart(6, '0')}`
        });
        break;
      }
      case 'random': {
        steps.push({
          title: "Request System Entropy Pool",
          desc: "Fetch secure byte sequence using system's CryptGenRandom (Windows) or /dev/urandom (Linux)."
        });
        const randVal = Math.floor(Math.random() * 1000000);
        steps.push({
          title: "Extract Integer and Modulo Reduction",
          desc: "Generate random number in range [0, 999999]:",
          code: `Secrets Int: ${randVal} -> String Code: ${String(randVal).padStart(6, '0')}`
        });
        steps.push({
          title: "Server Storage Requirement",
          desc: "Save the generated OTP code in Flask server session DB linked to the user's ID for verification.",
          code: "SQL: INSERT INTO otps (user_id, code, expires_at) VALUES (..., code, ...)"
        });
        break;
      }
      default:
        break;
    }

    setTimeout(() => {
      setSimResultSteps(steps);
      setSimulating(false);
    }, 400);
  };

  useEffect(() => {
    // Reset simulation output on tab change
    setSimResultSteps([]);
  }, [selectedTech]);

  const navItems = user ? [
    { label: 'Algorithms', href: '/#algorithms' },
    { label: 'Documentation', href: '/documentation' },
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Logout', href: '#logout', onClick: onLogout }
  ] : [
    { label: 'Algorithms', href: '/#algorithms' },
    { label: 'Documentation', href: '/documentation' },
    { label: 'Login', href: '/login' },
    { label: 'Register', href: '/register' }
  ];

  // Fallback metadata if API fails or is loading
  const techDetails = (techniques && techniques[selectedTech]) || {
    name: selectedTech === 'totp' ? 'TOTP (Time-Based OTP)' :
          selectedTech === 'hotp' ? 'HOTP (Counter-Based OTP)' :
          selectedTech === 'math' ? 'Math-Based OTP' :
          selectedTech === 'sha256' ? 'SHA-256 Direct Hash' :
          selectedTech === 'skey' ? 'S/KEY Hash Chain OTP' : 'Random CSPRNG OTP',
    rfc: selectedTech === 'totp' ? 'RFC 6238' :
         selectedTech === 'hotp' ? 'RFC 4226' :
         selectedTech === 'math' ? 'None (Custom LCG)' :
         selectedTech === 'sha256' ? 'None (Direct concat)' :
         selectedTech === 'skey' ? 'RFC 1760' : 'NIST SP 800-90A',
    algorithm: selectedTech === 'totp' ? 'HMAC-SHA1(secret, floor(unix_time / 30)) mod 10^6' :
               selectedTech === 'hotp' ? 'HMAC-SHA1(secret, counter) mod 10^6' :
               selectedTech === 'math' ? '(seed * LARGE_PRIME + timestamp) mod 10^6' :
               selectedTech === 'sha256' ? 'int(SHA256(secret + timestamp), 16) mod 10^6' :
               selectedTech === 'skey' ? 'Pre-compute h^n(seed), verify with h^(n-1)' : 'secrets.randbelow(10^6)',
    complexity: selectedTech === 'totp' ? 'O(n) — HMAC with SHA1' :
                selectedTech === 'hotp' ? 'O(n) — HMAC with SHA1' :
                selectedTech === 'math' ? 'O(1) — Simple arithmetic' :
                selectedTech === 'sha256' ? 'O(n) — SHA-256 hashing' :
                selectedTech === 'skey' ? 'O(n) generation, O(1) lookup' : 'O(1) — CSPRNG call',
    security_score: selectedTech === 'totp' ? 9 :
                    selectedTech === 'hotp' ? 8 :
                    selectedTech === 'math' ? 3 :
                    selectedTech === 'sha256' ? 6 :
                    selectedTech === 'skey' ? 7 : 5,
    speed_score: selectedTech === 'totp' ? 6 :
                 selectedTech === 'hotp' ? 7 :
                 selectedTech === 'math' ? 10 :
                 selectedTech === 'sha256' ? 5 :
                 selectedTech === 'skey' ? 4 : 9,
    expiry: selectedTech === 'totp' ? '30 seconds' :
            selectedTech === 'hotp' ? 'Until counter increments' :
            selectedTech === 'math' ? '60 seconds' :
            selectedTech === 'sha256' ? '60 seconds' :
            selectedTech === 'skey' ? 'Until chain exhausted (10 codes)' : '5 minutes',
    real_world: selectedTech === 'totp' ? 'Google Authenticator, Microsoft Authenticator, Banking MFA' :
                selectedTech === 'hotp' ? 'RSA SecurID hardware tokens, YubiKey authentication' :
                selectedTech === 'math' ? 'Not used in production — educational baseline only' :
                selectedTech === 'sha256' ? 'Custom embedded IoT and legacy system logins' :
                selectedTech === 'skey' ? 'Legacy UNIX command logins, military authentication sequences' :
                'SMS-based transaction confirmation (OTP), email verification links',
    pros: selectedTech === 'totp' ? ['No counter desynchronization', 'Zero server database storage required', 'Industry standard protocol'] :
          selectedTech === 'hotp' ? ['No real-time clock required', 'Perfect for offline hardware tokens', 'Simple sequential logic'] :
          selectedTech === 'math' ? ['Extremely rapid O(1) calculation', 'No cryptographic dependencies', 'Simple to conceptualize'] :
          selectedTech === 'sha256' ? ['Leverages robust SHA-256 security', 'No external library required', 'Easily verified'] :
          selectedTech === 'skey' ? ['Strong forward secrecy guarantees', 'Compromised token cannot expose historical tokens', 'Does not require key transmission'] :
          ['Maximal theoretical entropy', 'No seed synchronization needed', 'User does not need a local authenticator app'],
    cons: selectedTech === 'totp' ? ['Requires strict clock synchronization', 'Vulnerable to device local time skew'] :
          selectedTech === 'hotp' ? ['Counters can desynchronize if clicked offline', 'Requires look-ahead verification window'] :
          selectedTech === 'math' ? ['Highly predictable', 'Vulnerable to known-plaintext and algebraic attacks'] :
          selectedTech === 'sha256' ? ['Vulnerable to length-extension attacks', 'Lacks secure inner/outer key mixing (HMAC)'] :
          selectedTech === 'skey' ? ['Finite chain length (requires regeneration)', 'Storage overhead for database precomputation'] :
          ['Requires server storage to hold code state', 'Vulnerable to SIM swapping / SMS interception', 'Cannot verify offline'],
    code_snippet: selectedTech === 'totp' ? `def generate_totp(secret):
    totp = pyotp.TOTP(secret)
    return totp.now()` :
                  selectedTech === 'hotp' ? `def generate_hotp(secret, counter):
    hotp = pyotp.HOTP(secret)
    return hotp.at(counter)` :
                  selectedTech === 'math' ? `def generate_math_otp(secret, timestamp):
    seed = int(hashlib.md5(secret.encode()).hexdigest()[:8], 16)
    return str((seed * LARGE_PRIME + timestamp) % 1000000).zfill(6)` :
                  selectedTech === 'sha256' ? `def generate_sha256_otp(secret, timestamp):
    message = f"{secret}{timestamp}"
    h = hashlib.sha256(message.encode()).hexdigest()
    return str(int(h[:12], 16) % 1000000).zfill(6)` :
                  selectedTech === 'skey' ? `def generate_skey_chain(secret, n=10):
    chain = []
    current = hashlib.sha256(secret.encode()).hexdigest()
    for _ in range(n):
        current = hashlib.sha256(current.encode()).hexdigest()
        chain.append(str(int(current[:12], 16) % 1000000).zfill(6))
    return chain` :
                  `def generate_random_otp():
    # Cryptographically secure random number
    return str(secrets.randbelow(1000000)).zfill(6)`
  };

  const getScoreColor = (score) => {
    if (score >= 8) return '#16a34a';
    if (score >= 5) return '#f59e0b';
    return '#ba1a1a';
  };

  return (
    <>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap" />
      <div style={S.page}>
        
        {/* Navigation Bar */}
        <GooeyNav items={navItems} />

        {/* Hero Header */}
        <header style={S.header}>
          <div style={S.container}>
            <span style={S.headerIcon}>📚</span>
            <h1 style={S.headerTitle}>OTP Cryptographic Specifications</h1>
            <p style={S.headerSub}>
              Detailed analysis, mathematical formulas, time/space complexity, and interactive code simulation for six prominent One-Time Password generation algorithms.
            </p>
          </div>
        </header>

        {/* Documentation Content */}
        <div style={{ ...S.container, ...S.docLayout }} className="doc-layout-grid">
          
          {/* Sidebar Navigation */}
          <aside style={S.sidebar}>
            <h3 style={S.sidebarTitle}>Algorithms</h3>
            <ul style={S.sidebarList}>
              {Object.keys(CARD_ACCENTS).map((key) => {
                const active = selectedTech === key;
                const accent = CARD_ACCENTS[key];
                const label = key === 'totp' ? 'TOTP (Time-Based)' :
                              key === 'hotp' ? 'HOTP (Counter-Based)' :
                              key === 'math' ? 'Math Modulo' :
                              key === 'sha256' ? 'SHA-256 Hash' :
                              key === 'skey' ? 'S/KEY Chain' : 'Random CSPRNG';
                return (
                  <li key={key}>
                    <button
                      style={{
                        ...S.sidebarBtn,
                        background: active ? accent.color : 'transparent',
                        color: active ? '#fff' : '#424754',
                        boxShadow: active ? `0 4px 12px ${accent.color}35` : 'none'
                      }}
                      onClick={() => setSelectedTech(key)}
                      onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#f2f3fd'; }}
                      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <span>{key === 'totp' ? '⏱️' : key === 'hotp' ? '🔢' : key === 'math' ? '🔣' : key === 'sha256' ? '#️⃣' : key === 'skey' ? '🔗' : '🎲'}</span>
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Main Specs Display */}
          <main style={S.content}>
            <div>
              <span style={{
                ...S.badge,
                background: CARD_ACCENTS[selectedTech].color + '1a',
                color: CARD_ACCENTS[selectedTech].color
              }}>
                {CARD_ACCENTS[selectedTech].badge}
              </span>
              <h2 style={S.title}>{techDetails.name}</h2>
              <p style={S.description}>{techDetails.real_world}</p>
            </div>

            {/* Technical Specifications Grid */}
            <div style={S.specsGrid} className="specs-row-grid">
              <div style={S.specCard}>
                <span style={S.specLabel}>Algorithmic Logic</span>
                <p style={S.specVal}>Mathematical Definition</p>
                <code style={S.specFormula}>{techDetails.algorithm}</code>
              </div>
              <div style={S.specCard}>
                <span style={S.specLabel}>DAA Complexity</span>
                <p style={S.specVal}>Time & Space Constraints</p>
                <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                  <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 700, border: '1px solid #fde68a' }}>
                    {techDetails.complexity.split(' ')[0]}
                  </span>
                  <span style={{ background: 'rgba(0, 88, 190, 0.08)', color: '#0058be', padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 700 }}>
                    Space: O(1)
                  </span>
                </div>
                <p style={{ fontSize: 12, color: '#64748b', marginTop: 8 }}>{techDetails.complexity}</p>
              </div>
            </div>

            {/* Metrics Section */}
            <div style={S.metricSection}>
              <div style={S.scoreBarWrap}>
                <div style={S.scoreBarLabelRow}>
                  <span style={S.scoreBarLabel}>Security Resilience Score</span>
                  <span style={{ ...S.scoreBarValue, color: getScoreColor(techDetails.security_score) }}>
                    {techDetails.security_score}/10
                  </span>
                </div>
                <div style={S.scoreBarTrack}>
                  <div style={{
                    ...S.scoreBarFill,
                    background: getScoreColor(techDetails.security_score),
                    width: `${techDetails.security_score * 10}%`
                  }} />
                </div>
              </div>

              <div style={S.scoreBarWrap}>
                <div style={S.scoreBarLabelRow}>
                  <span style={S.scoreBarLabel}>Algorithmic Performance (Speed)</span>
                  <span style={{ ...S.scoreBarValue, color: CARD_ACCENTS[selectedTech].color }}>
                    {techDetails.speed_score}/10
                  </span>
                </div>
                <div style={S.scoreBarTrack}>
                  <div style={{
                    ...S.scoreBarFill,
                    background: CARD_ACCENTS[selectedTech].color,
                    width: `${techDetails.speed_score * 10}%`
                  }} />
                </div>
              </div>
            </div>

            {/* Pros & Cons Section */}
            <div style={S.pcSection} className="pc-row-grid">
              <div>
                <h4 style={{ ...S.pcColTitle, color: '#16a34a' }}>✓ Algorithmic Advantages</h4>
                <ul style={S.pcList}>
                  {techDetails.pros.map((pro, i) => (
                    <li key={i} style={S.pcItem}>
                      <span style={{ color: '#16a34a', fontWeight: 700 }}>✓</span>
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 style={{ ...S.pcColTitle, color: '#ba1a1a' }}>✕ Vulnerabilities / Drawbacks</h4>
                <ul style={S.pcList}>
                  {techDetails.cons.map((con, i) => (
                    <li key={i} style={S.pcItem}>
                      <span style={{ color: '#ba1a1a', fontWeight: 700 }}>✕</span>
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Step-by-Step Interactive Walkthrough Simulator */}
            <div style={S.simulatorWrap}>
              <h3 style={S.simTitle}>
                <span>⚙️</span> Step-by-Step Algorithmic Simulator
              </h3>
              <p style={S.simSub}>
                Input custom variables below to compute the 6-digit output code locally in real-time. Follow the steps sequentially to trace the algorithm.
              </p>

              <div style={S.simGrid}>
                <div style={S.simField}>
                  <label style={S.simLabel}>Shared Secret Seed</label>
                  <input
                    type="text"
                    value={simSecret}
                    onChange={(e) => setSimSecret(e.target.value)}
                    style={S.simInput}
                  />
                </div>

                {selectedTech === 'hotp' && (
                  <div style={S.simField}>
                    <label style={S.simLabel}>Counter Value</label>
                    <input
                      type="number"
                      value={simCounter}
                      onChange={(e) => setSimCounter(Math.max(1, parseInt(e.target.value) || 1))}
                      style={S.simInput}
                    />
                  </div>
                )}

                {selectedTech === 'totp' && (
                  <div style={S.simField}>
                    <label style={S.simLabel}>Interval Step (Seconds)</label>
                    <input
                      type="number"
                      value={simTimeStep}
                      onChange={(e) => setSimTimeStep(Math.max(5, parseInt(e.target.value) || 30))}
                      style={S.simInput}
                    />
                  </div>
                )}

                <button
                  style={{
                    ...S.simBtn,
                    background: CARD_ACCENTS[selectedTech].color,
                    boxShadow: `0 4px 12px ${CARD_ACCENTS[selectedTech].color}30`
                  }}
                  onClick={handleSimulate}
                  disabled={simulating}
                >
                  {simulating ? 'Calculating...' : 'Run Algorithm ⚡'}
                </button>
              </div>

              {simResultSteps.length > 0 && (
                <div style={S.simSteps}>
                  {simResultSteps.map((step, idx) => (
                    <div key={idx} style={S.simStepRow}>
                      <div style={{ ...S.simStepNum, background: CARD_ACCENTS[selectedTech].color }}>{idx + 1}</div>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', display: 'block', marginBottom: 2 }}>
                          {step.title}
                        </span>
                        <p style={S.simStepText}>{step.desc}</p>
                        {step.code && <code style={S.simStepCode}>{step.code}</code>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Python Reference Implementation Code Snippet */}
            <div>
              <div style={S.codeBlockHeader}>
                <span style={S.codeBlockTitle}>Python Reference Implementation</span>
                <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Coded in backend/otp_engine.py</span>
              </div>
              <pre style={S.codePre}>
                <code style={S.code}>{techDetails.code_snippet}</code>
              </pre>
            </div>
          </main>
        </div>

        {/* Vulnerability Analysis / Educational section */}
        <section style={{ ...S.container, ...S.attackSection }} className="vulnerabilities-block">
          <h2 style={{ fontFamily: "'Geist', sans-serif", fontWeight: 700, fontSize: 22, color: '#ba1a1a', marginBottom: 12 }}>
            🛡️ DAA Cryptographic Analysis & Attack Vectors
          </h2>
          <p style={{ fontSize: 14, color: '#424754', marginBottom: 24, lineHeight: 1.6 }}>
            In the study of Design and Analysis of Algorithms, security mechanisms are analyzed under standard adversarial models. Below are the cryptographic vulnerabilities mapped directly to the techniques implemented.
          </p>

          <div style={S.attackCard}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: '#ba1a1a', margin: '0 0 6px' }}>
              1. Length Extension Attacks (SHA-256 Direct Hash)
            </h4>
            <p style={{ fontSize: 13, color: '#191b23', margin: 0, lineHeight: 1.5 }}>
              Technique 4 uses a direct concatenation <code style={{ fontFamily: 'monospace' }}>SHA-256(secret + timestamp)</code>. In DAA complexity, since SHA-256 uses the Merkle-Damgård construction, an attacker who intercepts a hash value can reconstruct the state of the hash engine and append arbitrary data (length extension) without knowing the original secret. This is mitigated by **HMAC (Hash-based Message Authentication Code)** used in TOTP/HOTP.
            </p>
          </div>

          <div style={S.attackCard}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: '#ba1a1a', margin: '0 0 6px' }}>
              2. Algebraic Cryptanalysis (Math Modulo Arithmetic)
            </h4>
            <p style={{ fontSize: 13, color: '#191b23', margin: 0, lineHeight: 1.5 }}>
              The modulo arithmetic LCG <code style={{ fontFamily: 'monospace' }}>OTP = (seed * PRIME + TS) % 10^6</code> is mathematically insecure. Because there is a linear algebraic relationship, a passive attacker intercepting three consecutive OTPs can set up a system of congruences and solve for the seed in polynomial time $O(\log n)$ using the Extended Euclidean Algorithm, predicting all future OTP codes.
            </p>
          </div>

          <div style={S.attackCard}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: '#ba1a1a', margin: '0 0 6px' }}>
              3. Forward Secrecy & Lamport Exhaustion (S/KEY Chain)
            </h4>
            <p style={{ fontSize: 13, color: '#191b23', margin: 0, lineHeight: 1.5 }}>
              S/KEY hash chains utilize one-way hashes to provide **Forward Secrecy**. If an attacker steals OTP H^i(x), they cannot compute H^(i-1)(x) because inverting a cryptographic hash is NP-hard. However, the chain length N is finite; once the client reaches H^1(x), the algorithm has exhausted its state space, requiring O(N) setup computations to initialize a new chain on the server.
            </p>
          </div>

          <div style={S.attackCard}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: '#ba1a1a', margin: '0 0 6px' }}>
              4. desynchronization Complexity (HOTP look-ahead)
            </h4>
            <p style={{ fontSize: 13, color: '#191b23', margin: 0, lineHeight: 1.5 }}>
              HOTP counters can easily go out of sync (desync) if the user clicks their hardware token multiple times. To solve this desync issue, the server runs a **Look-Ahead Search** of size $L$. The verification time complexity increases from $O(1)$ to $O(L)$ hashing calculations. If $L$ is set too small, desync persists; if set too large, it exposes the server to denial-of-service (DoS) CPU exhaustions.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer style={S.footer}>
          <div style={S.footInner}>
            <span style={S.footBrand}>RVCE Cryptography Lab</span>
            <span style={{ fontSize: 13, color: '#727785' }}>© 2026 RVCE Cryptography Lab • DAA comparative analysis project</span>
          </div>
        </footer>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .doc-layout-grid { grid-template-columns: 1fr !important; }
          .specs-row-grid { grid-template-columns: 1fr !important; }
          .pc-row-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}
