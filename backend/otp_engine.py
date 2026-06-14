"""
otp_engine.py — 6 OTP Generation Techniques
=============================================
Implements all 6 OTP algorithms for the DAA project.
Each function is clearly separated for complexity analysis.

Time Complexity Analysis:
─────────────────────────
1. TOTP  (RFC 6238)  : O(n) where n = HMAC message block size (64 bytes for SHA1)
2. HOTP  (RFC 4226)  : O(n) where n = HMAC message block size
3. Math OTP          : O(1) — simple arithmetic operations
4. SHA-256 Hash OTP  : O(n) where n = input message length
5. S/KEY Hash Chain  : O(n) for generation (n = chain length), O(1) for lookup
6. Random CSPRNG     : O(1) — single random number generation

Security Score (out of 10):
───────────────────────────
1. TOTP       : 9/10  — Time-bound, HMAC-based, industry standard
2. HOTP       : 8/10  — Counter-bound, HMAC-based, but no expiry
3. Math OTP   : 3/10  — Predictable with known seed, no cryptographic strength
4. SHA-256    : 6/10  — Hash is one-way but lacks HMAC's key-mixing
5. S/KEY      : 7/10  — Forward-secure but finite chain
6. Random     : 5/10  — Secure generation but requires server storage
"""

import pyotp
import hashlib
import hmac
import secrets
import time
import struct


# ═══════════════════════════════════════════════════════════════════
# Technique 1: TOTP — Time-Based OTP (RFC 6238)
# ═══════════════════════════════════════════════════════════════════
# Algorithm: HMAC-SHA1(secret, floor(unix_time / 30)) mod 10^6
# Time Complexity: O(n) where n = message block size (64 bytes)
# Space Complexity: O(1)
# Used by: Google Authenticator, UPI payments, Banking apps
# ═══════════════════════════════════════════════════════════════════

def generate_totp(secret):
    """
    Generate a Time-Based OTP using RFC 6238.

    Steps:
    1. Get current Unix timestamp
    2. Divide by 30-second interval → time_step
    3. Compute HMAC-SHA1(secret, time_step)
    4. Dynamic truncation → 6-digit OTP

    Time Complexity: O(n)
      - HMAC involves two SHA1 hashes: O(n) each
      - n = block size = 64 bytes for SHA1
      - Total: O(2n) = O(n)

    :param secret: Base32-encoded secret key
    :return: 6-digit OTP string
    """
    totp = pyotp.TOTP(secret)
    otp = totp.now()
    return otp


def verify_totp(secret, otp):
    """Verify a TOTP code with ±1 window (allows 30s clock skew)."""
    totp = pyotp.TOTP(secret)
    return totp.verify(otp, valid_window=1)


def get_totp_remaining_seconds():
    """Get seconds remaining in current TOTP window."""
    return 30 - (int(time.time()) % 30)


# ═══════════════════════════════════════════════════════════════════
# Technique 2: HOTP — Counter-Based OTP (RFC 4226)
# ═══════════════════════════════════════════════════════════════════
# Algorithm: HMAC-SHA1(secret, counter) mod 10^6
# Time Complexity: O(n) where n = message block size
# Space Complexity: O(1) (counter stored in DB)
# Used by: RSA SecurID, hardware tokens, YubiKey
# ═══════════════════════════════════════════════════════════════════

def generate_hotp(secret, counter):
    """
    Generate a Counter-Based OTP using RFC 4226.

    Steps:
    1. Take current counter value
    2. Compute HMAC-SHA1(secret, counter)
    3. Dynamic truncation → 6-digit OTP
    4. Increment counter for next use

    Time Complexity: O(n)
      - Single HMAC-SHA1 computation
      - n = block size = 64 bytes
      - Counter encoding: O(1) — 8-byte big-endian

    :param secret: Base32-encoded secret key
    :param counter: Current counter value (monotonically increasing)
    :return: 6-digit OTP string
    """
    hotp = pyotp.HOTP(secret)
    otp = hotp.at(counter)
    return otp


def verify_hotp(secret, otp, counter, look_ahead=5):
    """
    Verify HOTP with look-ahead window.
    Checks counter to counter+look_ahead to handle desync.
    Returns the new counter if valid, or -1 if invalid.
    """
    hotp = pyotp.HOTP(secret)
    for i in range(look_ahead):
        if hotp.verify(otp, counter + i):
            return counter + i + 1  # Return next counter
    return -1


# ═══════════════════════════════════════════════════════════════════
# Technique 3: Math-Based OTP (Simple Modulo Arithmetic)
# ═══════════════════════════════════════════════════════════════════
# Algorithm: OTP = (seed × large_prime + timestamp) mod 10^6
# Time Complexity: O(1) — constant time arithmetic
# Space Complexity: O(1)
# Purpose: Demonstrate WHY simple math is INSECURE vs HMAC
# ═══════════════════════════════════════════════════════════════════

# Large prime number for modulo operation
LARGE_PRIME = 999999937  # Largest 9-digit prime


def generate_math_otp(secret, timestamp=None):
    """
    Generate a Math-Based OTP using simple modular arithmetic.

    Algorithm: OTP = (seed × LARGE_PRIME + timestamp) mod 10^6

    Time Complexity: O(1)
      - One multiplication: O(1) for fixed-width integers
      - One addition: O(1)
      - One modulo: O(1)
      - Total: O(1) — constant time

    WHY THIS IS INSECURE:
      - Knowing seed + prime → can predict ALL future OTPs
      - No cryptographic one-way function
      - Linear relationship is easily reversible
      - Vulnerable to: known-plaintext attack, algebraic analysis

    :param secret: Secret key string (used as seed)
    :param timestamp: Unix timestamp (defaults to current time)
    :return: 6-digit OTP string
    """
    if timestamp is None:
        timestamp = int(time.time())

    # Convert secret to numeric seed
    seed = int(hashlib.md5(secret.encode()).hexdigest()[:8], 16)

    # Simple modular arithmetic — O(1)
    otp_value = (seed * LARGE_PRIME + timestamp) % 1000000

    return str(otp_value).zfill(6)


def verify_math_otp(secret, otp, window=60):
    """Verify Math OTP within a time window (default 60 seconds)."""
    current_time = int(time.time())
    for t in range(current_time - window, current_time + 1):
        if generate_math_otp(secret, t) == otp:
            return True
    return False


# ═══════════════════════════════════════════════════════════════════
# Technique 4: SHA-256 Direct Hash OTP
# ═══════════════════════════════════════════════════════════════════
# Algorithm: OTP = int(SHA256(secret + timestamp), 16) mod 10^6
# Time Complexity: O(n) where n = input length
# Space Complexity: O(1)
# Purpose: Show difference between raw hash vs HMAC
# ═══════════════════════════════════════════════════════════════════

def generate_sha256_otp(secret, timestamp=None):
    """
    Generate an OTP using direct SHA-256 hashing.

    Algorithm: OTP = int(SHA256(secret || timestamp), 16) mod 10^6

    Time Complexity: O(n)
      - SHA-256 processes input in 64-byte blocks
      - n = len(secret) + len(str(timestamp))
      - Padding + compression: O(⌈n/64⌉) blocks
      - For typical input (~50 bytes): O(1) practical, O(n) theoretical

    DIFFERENCE FROM HMAC:
      - Raw hash: H(key || message) — vulnerable to length extension attack
      - HMAC: H(key ⊕ opad || H(key ⊕ ipad || message)) — secure key mixing
      - HMAC provides resistance to: length extension, related-key attacks

    :param secret: Secret key string
    :param timestamp: Unix timestamp (defaults to current time, floored to 60s)
    :return: 6-digit OTP string
    """
    if timestamp is None:
        timestamp = int(time.time()) // 60  # 60-second windows

    # Concatenate secret and timestamp — O(n)
    message = f"{secret}{timestamp}"

    # SHA-256 hash — O(n) where n = message length
    hash_hex = hashlib.sha256(message.encode()).hexdigest()

    # Convert first 12 hex chars to int, then mod 10^6 — O(1)
    otp_value = int(hash_hex[:12], 16) % 1000000

    return str(otp_value).zfill(6)


def verify_sha256_otp(secret, otp, window=2):
    """Verify SHA-256 OTP within window (in 60-second blocks)."""
    current_block = int(time.time()) // 60
    for t in range(current_block - window, current_block + window + 1):
        if generate_sha256_otp(secret, t) == otp:
            return True
    return False


# ═══════════════════════════════════════════════════════════════════
# Technique 5: S/KEY Lamport Hash Chain OTP
# ═══════════════════════════════════════════════════════════════════
# Algorithm: Pre-compute chain h^n(seed), use h^(n-1) next time
# Chain Length: 10 OTPs pre-generated
# Time Complexity: O(n) for generation, O(1) for individual lookup
# Space Complexity: O(n) where n = chain length
# Purpose: Demonstrate forward-secure hash chain concept
# ═══════════════════════════════════════════════════════════════════

SKEY_CHAIN_LENGTH = 10


def generate_skey_chain(secret, chain_length=SKEY_CHAIN_LENGTH):
    """
    Generate a complete S/KEY hash chain.

    Algorithm (Lamport Hash Chain):
    1. Start with seed = SHA256(secret)
    2. Compute h^1(seed), h^2(seed), ..., h^n(seed)
    3. Store entire chain
    4. Use from the END of chain first (h^n, then h^(n-1), ...)
    5. Server stores h^(i+1) to verify h^i

    Time Complexity: O(n)
      - n = chain_length (default 10)
      - Each hash: O(m) where m = hash input size (fixed 32 bytes)
      - Total: O(n × m) ≈ O(n) since m is constant

    Space Complexity: O(n)
      - Stores n hash values in the chain

    FORWARD SECURITY:
      - Knowing h^i does NOT reveal h^(i-1) (one-way hash)
      - Even if current OTP is stolen, past OTPs remain secure
      - Chain is finite — must regenerate after exhaustion

    :param secret: Secret key string
    :param chain_length: Number of OTPs in the chain
    :return: List of 6-digit OTP strings (index 0 = innermost hash)
    """
    chain = []

    # Start with seed — O(m)
    current = hashlib.sha256(secret.encode()).hexdigest()

    for i in range(chain_length):
        # Hash iteratively — O(m) per step, O(n × m) total
        current = hashlib.sha256(current.encode()).hexdigest()
        # Convert to 6-digit OTP — O(1)
        otp_value = int(current[:12], 16) % 1000000
        chain.append(str(otp_value).zfill(6))

    return chain


def get_skey_otp(secret, index):
    """
    Get a specific OTP from the S/KEY chain.

    Time Complexity: O(index)
      - Must recompute chain up to the desired index
      - Individual lookup after generation: O(1)

    :param secret: Secret key string
    :param index: Chain index (0 = first generated, n-1 = last)
    :return: 6-digit OTP string
    """
    chain = generate_skey_chain(secret)
    if 0 <= index < len(chain):
        return chain[index]
    return None


def verify_skey_otp(secret, otp, expected_index):
    """Verify S/KEY OTP at a specific chain index."""
    chain = generate_skey_chain(secret)
    if 0 <= expected_index < len(chain):
        return chain[expected_index] == otp
    return False


# ═══════════════════════════════════════════════════════════════════
# Technique 6: Random CSPRNG OTP
# ═══════════════════════════════════════════════════════════════════
# Algorithm: secrets.randbelow(10^6) — stored server-side
# Time Complexity: O(1) — single CSPRNG call
# Space Complexity: O(1) — stored in database
# Expiry: 5 minutes (simulates SMS OTP)
# Purpose: Show how SMS OTPs work and their server-storage limitation
# ═══════════════════════════════════════════════════════════════════

def generate_random_otp():
    """
    Generate a cryptographically secure random OTP.

    Algorithm: Uses Python's `secrets` module (CSPRNG)
      - On Linux: reads from /dev/urandom
      - On Windows: uses CryptGenRandom
      - Generates uniform random number in [0, 999999]

    Time Complexity: O(1)
      - Single system call to CSPRNG
      - No computation beyond random number generation
      - Modular reduction is O(1) for fixed-width integers

    LIMITATIONS (vs TOTP/HOTP):
      - Must be stored server-side → database dependency
      - Must be transmitted to user → vulnerable during transit (SMS interception)
      - No mathematical relationship to secret → cannot verify offline
      - Requires dedicated storage and cleanup

    :return: 6-digit OTP string
    """
    otp_value = secrets.randbelow(1000000)
    return str(otp_value).zfill(6)


# ═══════════════════════════════════════════════════════════════════
# Dispatcher — Central OTP Generation Function
# ═══════════════════════════════════════════════════════════════════

def generate_otp(technique, secret, counter=0, skey_index=None):
    """
    Generate OTP using the specified technique.

    :param technique: One of 'totp', 'hotp', 'math', 'sha256', 'skey', 'random'
    :param secret: User's secret key
    :param counter: HOTP counter (only for HOTP)
    :param skey_index: S/KEY chain index (only for S/KEY)
    :return: 6-digit OTP string
    """
    if technique == 'totp':
        return generate_totp(secret)
    elif technique == 'hotp':
        return generate_hotp(secret, counter)
    elif technique == 'math':
        return generate_math_otp(secret)
    elif technique == 'sha256':
        return generate_sha256_otp(secret)
    elif technique == 'skey':
        index = skey_index if skey_index is not None else 0
        return get_skey_otp(secret, index)
    elif technique == 'random':
        return generate_random_otp()
    else:
        raise ValueError(f"Unknown technique: {technique}")


# ═══════════════════════════════════════════════════════════════════
# Metadata — Complexity & Security Information
# ═══════════════════════════════════════════════════════════════════

def get_complexity(technique):
    """Return time complexity string for a technique."""
    complexities = {
        'totp': 'O(n) — HMAC with SHA1',
        'hotp': 'O(n) — HMAC with SHA1',
        'math': 'O(1) — Simple arithmetic',
        'sha256': 'O(n) — SHA-256 hashing',
        'skey': 'O(n) generation, O(1) lookup',
        'random': 'O(1) — CSPRNG call'
    }
    return complexities.get(technique, 'Unknown')


def get_security_score(technique):
    """Return security score (out of 10) for a technique."""
    scores = {
        'totp': 9,
        'hotp': 8,
        'math': 3,
        'sha256': 6,
        'skey': 7,
        'random': 5
    }
    return scores.get(technique, 0)


def get_technique_info(technique):
    """Return detailed info about a technique for the comparison view."""
    info = {
        'totp': {
            'name': 'TOTP (Time-Based OTP)',
            'full_name': 'Time-Based One-Time Password',
            'rfc': 'RFC 6238',
            'algorithm': 'HMAC-SHA1(secret, floor(unix_time / 30)) mod 10^6',
            'complexity': 'O(n)',
            'security_score': 9,
            'speed_score': 6,
            'expiry': '30 seconds',
            'real_world': 'Google Authenticator, Microsoft Authenticator, UPI payments, Banking apps',
            'code_snippet': '''def generate_totp(secret):
    totp = pyotp.TOTP(secret)
    return totp.now()  # HMAC-SHA1 based''',
            'pros': ['Time-bound expiry', 'No server storage needed', 'Industry standard', 'Offline verification'],
            'cons': ['Requires synchronized clocks', 'Fixed 30s window']
        },
        'hotp': {
            'name': 'HOTP (Counter-Based OTP)',
            'full_name': 'HMAC-Based One-Time Password',
            'rfc': 'RFC 4226',
            'algorithm': 'HMAC-SHA1(secret, counter) mod 10^6',
            'complexity': 'O(n)',
            'security_score': 8,
            'speed_score': 7,
            'expiry': 'Until used (counter increments)',
            'real_world': 'RSA SecurID, YubiKey, Hardware security tokens',
            'code_snippet': '''def generate_hotp(secret, counter):
    hotp = pyotp.HOTP(secret)
    return hotp.at(counter)  # Counter-based HMAC''',
            'pros': ['No time dependency', 'Simple counter mechanism', 'Hardware token friendly'],
            'cons': ['Counter desync possible', 'No automatic expiry', 'Look-ahead window needed']
        },
        'math': {
            'name': 'Math-Based OTP',
            'full_name': 'Simple Modular Arithmetic OTP',
            'rfc': 'None (custom)',
            'algorithm': '(seed × large_prime + timestamp) mod 10^6',
            'complexity': 'O(1)',
            'security_score': 3,
            'speed_score': 10,
            'expiry': '60 seconds',
            'real_world': 'Educational purposes only — NOT used in production',
            'code_snippet': '''def generate_math_otp(secret, timestamp):
    seed = int(md5(secret).hexdigest()[:8], 16)
    return (seed * PRIME + timestamp) % 10**6''',
            'pros': ['Extremely fast O(1)', 'Simple to implement', 'No library dependency'],
            'cons': ['Predictable with known seed', 'No cryptographic strength', 'Vulnerable to algebraic attack']
        },
        'sha256': {
            'name': 'SHA-256 Direct Hash OTP',
            'full_name': 'SHA-256 Direct Hash One-Time Password',
            'rfc': 'None (custom)',
            'algorithm': 'int(SHA256(secret + timestamp), 16) mod 10^6',
            'complexity': 'O(n)',
            'security_score': 6,
            'speed_score': 5,
            'expiry': '60 seconds',
            'real_world': 'Some custom authentication systems, IoT devices',
            'code_snippet': '''def generate_sha256_otp(secret, timestamp):
    msg = f"{secret}{timestamp}"
    h = sha256(msg.encode()).hexdigest()
    return int(h[:12], 16) % 10**6''',
            'pros': ['One-way hash function', 'Stronger than math OTP', 'SHA-256 is well-studied'],
            'cons': ['Vulnerable to length extension', 'No key mixing like HMAC', 'Raw concatenation is risky']
        },
        'skey': {
            'name': 'S/KEY Hash Chain OTP',
            'full_name': 'S/KEY Lamport Hash Chain',
            'rfc': 'RFC 1760',
            'algorithm': 'Pre-compute h^n(seed), use h^(n-1) each time',
            'complexity': 'O(n) generation, O(1) lookup',
            'security_score': 7,
            'speed_score': 4,
            'expiry': 'Until chain exhausted (10 OTPs)',
            'real_world': 'Legacy UNIX systems, military authentication, academic research',
            'code_snippet': '''def generate_skey_chain(secret, n=10):
    chain = []
    current = sha256(secret).hexdigest()
    for i in range(n):
        current = sha256(current).hexdigest()
        chain.append(int(current[:12],16) % 10**6)
    return chain''',
            'pros': ['Forward-secure', 'Compromised OTP cannot reveal past OTPs', 'No real-time computation'],
            'cons': ['Finite chain length', 'Must regenerate after exhaustion', 'Storage overhead for chain']
        },
        'random': {
            'name': 'Random CSPRNG OTP',
            'full_name': 'Cryptographically Secure Random OTP',
            'rfc': 'None (NIST SP 800-90A)',
            'algorithm': 'secrets.randbelow(10^6)',
            'complexity': 'O(1)',
            'security_score': 5,
            'speed_score': 9,
            'expiry': '5 minutes (SMS-style)',
            'real_world': 'SMS OTPs, Email verification codes, Phone call OTPs',
            'code_snippet': '''def generate_random_otp():
    return secrets.randbelow(10**6)
    # Must be stored server-side for verification''',
            'pros': ['Truly random', 'Simple to implement', 'No secret key needed on client'],
            'cons': ['Requires server storage', 'Vulnerable during transmission', 'Cannot verify offline']
        }
    }
    return info.get(technique, {})


def get_all_techniques_info():
    """Return info for all techniques."""
    techniques = ['totp', 'hotp', 'math', 'sha256', 'skey', 'random']
    return {t: get_technique_info(t) for t in techniques}
