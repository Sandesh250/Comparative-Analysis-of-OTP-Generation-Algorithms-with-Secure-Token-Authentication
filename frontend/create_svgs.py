import os

def create_svg(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content.strip())

# SVGs for ALGO Posters
# TOTP Poster SVG (Time/Timer, blue/indigo theme)
totp_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">
  <defs>
    <linearGradient id="totp-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0058be" />
      <stop offset="100%" stop-color="#1e1b4b" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="40" fill="url(#totp-grad)"/>
  
  <!-- Outer glowing ring -->
  <circle cx="200" cy="200" r="110" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="8"/>
  <!-- Animated progress arc -->
  <circle cx="200" cy="200" r="110" fill="none" stroke="#60a5fa" stroke-width="8" stroke-dasharray="690" stroke-dashoffset="180" stroke-linecap="round"/>
  
  <!-- Clock hands -->
  <line x1="200" y1="200" x2="200" y2="120" stroke="#ffffff" stroke-width="6" stroke-linecap="round" />
  <line x1="200" y1="200" x2="270" y2="200" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.8" />
  
  <!-- Padlock in the center -->
  <rect x="180" y="195" width="40" height="30" rx="6" fill="#60a5fa"/>
  <path d="M190 195 V180 a10 10 0 0 1 20 0 v15" fill="none" stroke="#60a5fa" stroke-width="5" stroke-linecap="round"/>
  
  <text x="200" y="340" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="24" text-anchor="middle" letter-spacing="2">TOTP ENGINE</text>
  <text x="200" y="365" fill="#93c5fd" font-family="'Inter', sans-serif" font-size="14" text-anchor="middle" opacity="0.8">Time-Based Generator</text>
</svg>
"""

# HOTP Poster SVG (Counter-based, purple theme)
hotp_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">
  <defs>
    <linearGradient id="hotp-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4648d4" />
      <stop offset="100%" stop-color="#311066" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="40" fill="url(#hotp-grad)"/>
  
  <!-- Counter Steps -->
  <path d="M90 270 h50 v-50 h50 v-50 h50 v-50 h50 v-50" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="6"/>
  <path d="M90 270 h50 v-50 h50 v-50" fill="none" stroke="#a78bfa" stroke-width="6"/>
  
  <!-- Step Circles -->
  <circle cx="90" cy="270" r="10" fill="#a78bfa"/>
  <circle cx="140" cy="270" r="10" fill="#a78bfa"/>
  <circle cx="140" cy="220" r="10" fill="#a78bfa"/>
  <circle cx="190" cy="220" r="10" fill="#a78bfa"/>
  <circle cx="190" cy="170" r="10" fill="#a78bfa"/>
  <circle cx="240" cy="170" r="10" fill="rgba(255,255,255,0.2)"/>
  <circle cx="290" cy="120" r="10" fill="rgba(255,255,255,0.2)"/>
  
  <!-- Increment Key -->
  <rect x="230" y="240" width="60" height="40" rx="8" fill="#a78bfa" transform="rotate(-15, 260, 260)"/>
  <text x="260" y="265" fill="#311066" font-family="'Geist', sans-serif" font-weight="black" font-size="18" text-anchor="middle" transform="rotate(-15, 260, 260)">C + 1</text>
  
  <text x="200" y="340" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="24" text-anchor="middle" letter-spacing="2">HOTP ENGINE</text>
  <text x="200" y="365" fill="#c084fc" font-family="'Inter', sans-serif" font-size="14" text-anchor="middle" opacity="0.8">HMAC Counter-Based</text>
</svg>
"""

# Modulo Math Poster SVG (Crimson theme)
math_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">
  <defs>
    <linearGradient id="math-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ba1a1a" />
      <stop offset="100%" stop-color="#450a0a" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="40" fill="url(#math-grad)"/>
  
  <!-- Math symbols overlay -->
  <text x="200" y="180" fill="rgba(255,255,255,0.15)" font-family="'JetBrains Mono', monospace" font-size="160" text-anchor="middle" font-weight="bold">%</text>
  
  <text x="110" y="150" fill="#fca5a5" font-family="monospace" font-size="32" opacity="0.4">f(x)</text>
  <text x="280" y="240" fill="#fca5a5" font-family="monospace" font-size="28" opacity="0.4">mod N</text>
  <text x="100" y="260" fill="#fca5a5" font-family="monospace" font-size="36" opacity="0.5">×</text>
  <text x="270" y="110" fill="#fca5a5" font-family="monospace" font-size="36" opacity="0.5">+</text>
  
  <!-- Equation in the center -->
  <rect x="80" y="190" width="240" height="50" rx="10" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
  <text x="200" y="222" fill="#fca5a5" font-family="'JetBrains Mono', monospace" font-size="18" text-anchor="middle" font-weight="bold">X_n = (A·X_n-1 + C) % M</text>
  
  <text x="200" y="340" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="24" text-anchor="middle" letter-spacing="2">MODULO MATH</text>
  <text x="200" y="365" fill="#fca5a5" font-family="'Inter', sans-serif" font-size="14" text-anchor="middle" opacity="0.8">Linear Congruential Logic</text>
</svg>
"""

# SHA-256 Poster SVG (Teal theme)
sha256_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">
  <defs>
    <linearGradient id="sha-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00628d" />
      <stop offset="100%" stop-color="#042f44" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="40" fill="url(#sha-grad)"/>
  
  <!-- Chain Links -->
  <rect x="150" y="100" width="100" height="60" rx="15" fill="none" stroke="#5eead4" stroke-width="10" stroke-opacity="0.3"/>
  <rect x="150" y="160" width="100" height="60" rx="15" fill="none" stroke="#5eead4" stroke-width="10"/>
  <rect x="150" y="220" width="100" height="60" rx="15" fill="none" stroke="#5eead4" stroke-width="10" stroke-opacity="0.3"/>
  
  <!-- Hash lock graphic -->
  <rect x="130" y="170" width="140" height="40" rx="6" fill="#042f44" stroke="#5eead4" stroke-width="3"/>
  <text x="200" y="195" fill="#5eead4" font-family="'JetBrains Mono', monospace" font-weight="bold" font-size="14" text-anchor="middle">SHA-256 HASH</text>
  
  <text x="200" y="340" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="24" text-anchor="middle" letter-spacing="2">SHA-256 CHAIN</text>
  <text x="200" y="365" fill="#99f6e4" font-family="'Inter', sans-serif" font-size="14" text-anchor="middle" opacity="0.8">Cryptographic Hash Chain</text>
</svg>
"""

# S/KEY Poster SVG (Amber theme)
skey_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">
  <defs>
    <linearGradient id="skey-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#b45309" />
      <stop offset="100%" stop-color="#451a03" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="40" fill="url(#skey-grad)"/>
  
  <!-- Key and chains -->
  <path d="M120 200 h160 M280 200 v-20 h-20 M250 200 v-20 h-20" fill="none" stroke="#fcd34d" stroke-width="10" stroke-linecap="round"/>
  <!-- Key head -->
  <circle cx="120" cy="200" r="30" fill="none" stroke="#fcd34d" stroke-width="10"/>
  
  <circle cx="200" cy="140" r="12" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="4"/>
  <circle cx="200" cy="260" r="12" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="4"/>
  
  <text x="200" y="340" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="24" text-anchor="middle" letter-spacing="2">S/KEY ENGINE</text>
  <text x="200" y="365" fill="#fef08a" font-family="'Inter', sans-serif" font-size="14" text-anchor="middle" opacity="0.8">Reverse Hash Chain</text>
</svg>
"""

# Random PRNG Poster SVG (Indigo theme)
random_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">
  <defs>
    <linearGradient id="rand-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4338ca" />
      <stop offset="100%" stop-color="#1e1b4b" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="40" fill="url(#rand-grad)"/>
  
  <!-- 3D Dice -->
  <rect x="140" y="120" width="120" height="120" rx="20" fill="none" stroke="#c7d2fe" stroke-width="8" transform="rotate(15, 200, 180)"/>
  <circle cx="170" cy="155" r="10" fill="#c7d2fe" transform="rotate(15, 200, 180)"/>
  <circle cx="200" cy="180" r="10" fill="#c7d2fe" transform="rotate(15, 200, 180)"/>
  <circle cx="230" cy="205" r="10" fill="#c7d2fe" transform="rotate(15, 200, 180)"/>
  <circle cx="230" cy="155" r="10" fill="#c7d2fe" transform="rotate(15, 200, 180)"/>
  <circle cx="170" cy="205" r="10" fill="#c7d2fe" transform="rotate(15, 200, 180)"/>
  
  <text x="200" y="340" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="24" text-anchor="middle" letter-spacing="2">RANDOM PRNG</text>
  <text x="200" y="365" fill="#c7d2fe" font-family="'Inter', sans-serif" font-size="14" text-anchor="middle" opacity="0.8">OS Cryptographic Entropy</text>
</svg>
"""

# SVGs for FEATURES (Circular Gallery)
# Feature 1: Real-time OTP (Lightning)
feat_realtime_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">
  <defs>
    <linearGradient id="feat1-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
  </defs>
  <rect width="400" height="300" rx="30" fill="url(#feat1-grad)"/>
  <path d="M220 50 L140 160 h60 L180 250 L260 140 h-60 Z" fill="#ffffff" filter="drop-shadow(0 0 10px rgba(255,255,255,0.6))"/>
  <text x="200" y="270" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">REAL-TIME OTP</text>
</svg>
"""

# Feature 2: Live Benchmarking (Chart)
feat_benchmark_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">
  <defs>
    <linearGradient id="feat2-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8b5cf6" />
      <stop offset="100%" stop-color="#5b21b6" />
    </linearGradient>
  </defs>
  <rect width="400" height="300" rx="30" fill="url(#feat2-grad)"/>
  <!-- Chart Bars -->
  <rect x="110" y="170" width="40" height="60" rx="5" fill="#c084fc"/>
  <rect x="180" y="110" width="40" height="120" rx="5" fill="#ffffff"/>
  <rect x="250" y="70" width="40" height="160" rx="5" fill="#a78bfa"/>
  <line x1="80" y1="230" x2="320" y2="230" stroke="rgba(255,255,255,0.4)" stroke-width="4" stroke-linecap="round"/>
  <text x="200" y="270" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">LIVE BENCHMARKS</text>
</svg>
"""

# Feature 3: Security Analysis (Shield)
feat_security_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">
  <defs>
    <linearGradient id="feat3-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981" />
      <stop offset="100%" stop-color="#065f46" />
    </linearGradient>
  </defs>
  <rect width="400" height="300" rx="30" fill="url(#feat3-grad)"/>
  <!-- Shield Path -->
  <path d="M200 60 C240 60 280 80 280 130 C280 200 200 240 200 240 C200 240 120 200 120 130 C120 80 160 60 200 60 Z" fill="#ffffff"/>
  <!-- Inner checkmark -->
  <path d="M170 145 L190 165 L230 125" fill="none" stroke="#10b981" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="200" y="270" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">SECURITY ANALYSIS</text>
</svg>
"""

# Feature 4: Audit Logs (Document)
feat_audit_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">
  <defs>
    <linearGradient id="feat4-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f59e0b" />
      <stop offset="100%" stop-color="#9a3412" />
    </linearGradient>
  </defs>
  <rect width="400" height="300" rx="30" fill="url(#feat4-grad)"/>
  <!-- Clipboard/Logs -->
  <rect x="130" y="60" width="140" height="170" rx="10" fill="#ffffff"/>
  <rect x="170" y="45" width="60" height="25" rx="5" fill="#f59e0b"/>
  <!-- Lines in log -->
  <line x1="160" y1="100" x2="240" y2="100" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>
  <line x1="160" y1="130" x2="240" y2="130" stroke="#d97706" stroke-width="6" stroke-linecap="round"/>
  <line x1="160" y1="160" x2="210" y2="160" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>
  
  <text x="200" y="270" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">AUDIT TRAILS</text>
</svg>
"""

# Feature 5: Backup Codes (Vault Key)
feat_backup_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">
  <defs>
    <linearGradient id="feat5-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6366f1" />
      <stop offset="100%" stop-color="#312e81" />
    </linearGradient>
  </defs>
  <rect width="400" height="300" rx="30" fill="url(#feat5-grad)"/>
  <!-- Key -->
  <circle cx="160" cy="140" r="35" fill="none" stroke="#ffffff" stroke-width="10"/>
  <rect x="195" y="135" width="80" height="10" fill="#ffffff"/>
  <rect x="235" y="145" width="10" height="20" fill="#ffffff"/>
  <rect x="255" y="145" width="10" height="20" fill="#ffffff"/>
  
  <text x="200" y="270" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">BACKUP CODES</text>
</svg>
"""

# Feature 6: JWT Tokens (Coin Token)
feat_jwt_svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">
  <defs>
    <linearGradient id="feat6-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ec4899" />
      <stop offset="100%" stop-color="#831843" />
    </linearGradient>
  </defs>
  <rect width="400" height="300" rx="30" fill="url(#feat6-grad)"/>
  <!-- JWT Coin -->
  <circle cx="200" cy="140" r="60" fill="none" stroke="#ffffff" stroke-width="8"/>
  <circle cx="200" cy="140" r="45" fill="none" stroke="#fbcfe8" stroke-width="4" stroke-dasharray="10 10"/>
  <text x="200" y="148" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="black" font-size="24" text-anchor="middle">JWT</text>
  
  <text x="200" y="270" fill="#ffffff" font-family="'Geist', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">JWT VERIFICATION</text>
</svg>
"""

# Save all SVGs
create_svg("src/assets/posters/totp.svg", totp_svg)
create_svg("src/assets/posters/hotp.svg", hotp_svg)
create_svg("src/assets/posters/math.svg", math_svg)
create_svg("src/assets/posters/sha256.svg", sha256_svg)
create_svg("src/assets/posters/skey.svg", skey_svg)
create_svg("src/assets/posters/random.svg", random_svg)

create_svg("src/assets/features/realtime.svg", feat_realtime_svg)
create_svg("src/assets/features/benchmark.svg", feat_benchmark_svg)
create_svg("src/assets/features/security.svg", feat_security_svg)
create_svg("src/assets/features/audit.svg", feat_audit_svg)
create_svg("src/assets/features/backup.svg", feat_backup_svg)
create_svg("src/assets/features/jwt.svg", feat_jwt_svg)

print("SVG assets generated successfully!")
