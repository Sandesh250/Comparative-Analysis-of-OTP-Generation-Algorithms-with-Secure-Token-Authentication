"""
app.py — Flask Main Application
================================
Central API server for the OTP & Secure Token Generation System.
All routes are defined here with CORS support.

API Response Format:
{
    "success": bool,
    "data": {},
    "message": "string",
    "timestamp": unix_time
}
"""

import os
import time
import hashlib
import io
import base64
import threading

from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import pyotp
import qrcode

from database import (
    init_db, create_user, get_user_by_username, get_user_by_id,
    update_hotp_counter, update_skey_index,
    store_otp_session, check_otp_used, mark_otp_used, get_active_otp,
    log_audit, get_audit_logs, get_stats,
    store_jwt_token,
    store_backup_codes, get_backup_codes, use_backup_code
)
from otp_engine import (
    generate_otp, generate_totp, verify_totp,
    generate_hotp, verify_hotp,
    generate_math_otp, verify_math_otp,
    generate_sha256_otp, verify_sha256_otp,
    generate_skey_chain, verify_skey_otp, get_skey_otp,
    generate_random_otp,
    get_totp_remaining_seconds,
    get_technique_info, get_all_techniques_info,
    SKEY_CHAIN_LENGTH
)
from benchmark import run_benchmark, run_complexity_benchmark
from jwt_manager import create_token, verify_token, token_required, get_token_hash
from rate_limiter import check_rate_limit, record_failure, record_success, get_max_attempts


# ─── Flask App Setup ──────────────────────────────────────────────

app = Flask(__name__)

# CORS — allow Vercel frontend + any explicitly set origins
# CORS_ORIGINS can be a comma-separated list of origins, or '*'
_raw_origins = os.environ.get('CORS_ORIGINS', '*')
if _raw_origins == '*':
    cors_origins = '*'
else:
    # Strip trailing slashes from each origin
    cors_origins = [o.strip().rstrip('/') for o in _raw_origins.split(',')]

CORS(app, resources={r"/api/*": {
    "origins": cors_origins,
    "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    "allow_headers": ["Content-Type", "Authorization"]
}})

# Initialize database on startup
init_db()


# ─── Helper Functions ─────────────────────────────────────────────

def api_response(success, data=None, message="", status_code=200):
    """Standardized API response format."""
    return jsonify({
        'success': success,
        'data': data or {},
        'message': message,
        'timestamp': time.time()
    }), status_code


def get_client_ip():
    """Get client IP address from request."""
    if request.headers.get('X-Forwarded-For'):
        return request.headers.get('X-Forwarded-For').split(',')[0].strip()
    return request.remote_addr or '127.0.0.1'


# ═══════════════════════════════════════════════════════════════════
# AUTH ENDPOINTS
# ═══════════════════════════════════════════════════════════════════

@app.route('/api/register', methods=['POST'])
def register():
    """
    Register a new user.

    Input: { username, password }
    Action:
      1. Validate input
      2. Hash password with Werkzeug (pbkdf2:sha256)
      3. Generate secret key using pyotp.random_base32()
      4. Create user in database
      5. Generate QR code for Google Authenticator
    Response: { user_id, secret_key, qr_code_base64 }
    """
    data = request.get_json()

    if not data or not data.get('username') or not data.get('password'):
        return api_response(False, message="Username and password are required", status_code=400)

    username = data['username'].strip()
    password = data['password']
    phone_number = data.get('phone_number', '').strip()

    # Validate username
    if len(username) < 3 or len(username) > 30:
        return api_response(False, message="Username must be 3-30 characters", status_code=400)

    # Check if user already exists
    existing = get_user_by_username(username)
    if existing:
        return api_response(False, message="Username already exists", status_code=409)

    # Validate password
    if len(password) < 6:
        return api_response(False, message="Password must be at least 6 characters", status_code=400)

    # Generate secret key and hash password
    secret_key = pyotp.random_base32()
    password_hash = generate_password_hash(password, method='pbkdf2:sha256')

    # Create user in database
    user_id = create_user(username, password_hash, secret_key, phone_number)

    # Generate QR code for Google Authenticator
    totp = pyotp.TOTP(secret_key)
    provisioning_uri = totp.provisioning_uri(
        name=username,
        issuer_name="RVCE-OTP-System"
    )

    # Create QR code image
    qr = qrcode.QRCode(version=1, box_size=10, border=4)
    qr.add_data(provisioning_uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")

    # Convert to base64
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    qr_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')

    return api_response(True, {
        'user_id': user_id,
        'username': username,
        'secret_key': secret_key,
        'qr_code_base64': f"data:image/png;base64,{qr_base64}",
        'provisioning_uri': provisioning_uri
    }, "User registered successfully")


@app.route('/api/login', methods=['POST'])
def login():
    """
    Login with username and password (step 1 of 2FA).

    Input: { username, password }
    Response: { user_id, username, requires_otp: true }
    """
    data = request.get_json()

    if not data or not data.get('username') or not data.get('password'):
        return api_response(False, message="Username and password are required", status_code=400)

    username = data['username'].strip()
    password = data['password']

    # Find user
    user = get_user_by_username(username)
    if not user:
        return api_response(False, message="Invalid username or password", status_code=401)

    # Verify password
    if not check_password_hash(user['password_hash'], password):
        return api_response(False, message="Invalid username or password", status_code=401)

    # Check rate limit
    is_locked, remaining, fail_count = check_rate_limit(user['id'])
    if is_locked:
        return api_response(False, {
            'locked': True,
            'locked_seconds': remaining,
            'fail_count': fail_count
        }, f"Account locked. Try again in {remaining} seconds.", status_code=429)

    return api_response(True, {
        'user_id': user['id'],
        'username': user['username'],
        'requires_otp': True,
        'phone_number': user.get('phone_number', ''),
        'hotp_counter': user['hotp_counter'],
        'skey_index': user['skey_index']
    }, "Credentials verified. Please enter OTP.")


@app.route('/api/verify-otp', methods=['POST'])
def verify_otp_route():
    """
    Verify OTP and issue JWT token (step 2 of 2FA).

    Input: { user_id, otp, technique }
    Action:
      1. Check rate limit
      2. Get user from DB
      3. Validate OTP based on technique
      4. Check replay protection
      5. On success: issue JWT, reset fail counter
      6. On failure: increment fail counter, check lockout
    Response: { success, jwt_token, message }
    """
    data = request.get_json()

    if not data or not data.get('user_id') or not data.get('otp') or not data.get('technique'):
        return api_response(False, message="user_id, otp, and technique are required", status_code=400)

    user_id = data['user_id']
    otp = str(data['otp']).strip()
    technique = data['technique'].lower()
    ip_address = get_client_ip()

    valid_techniques = ['totp', 'hotp', 'math', 'sha256', 'skey', 'random']
    if technique not in valid_techniques:
        return api_response(False, message=f"Invalid technique. Use one of: {', '.join(valid_techniques)}", status_code=400)

    # Check rate limit
    is_locked, remaining, fail_count = check_rate_limit(user_id)
    if is_locked:
        return api_response(False, {
            'locked': True,
            'locked_seconds': remaining,
            'fail_count': fail_count
        }, f"Account locked due to too many failed attempts. Try again in {remaining} seconds.", status_code=429)

    # Get user
    user = get_user_by_id(user_id)
    if not user:
        return api_response(False, message="User not found", status_code=404)

    secret = user['secret_key']

    # Replay protection: check if OTP was already used
    otp_hash = hashlib.sha256(f"{otp}{technique}{user_id}".encode()).hexdigest()
    if check_otp_used(user_id, otp_hash, technique):
        log_audit(user_id, technique, False, ip_address)
        return api_response(False, message="OTP already used (replay protection)", status_code=400)

    # ─── Verify OTP based on technique ───
    is_valid = False

    if technique == 'totp':
        is_valid = verify_totp(secret, otp)

    elif technique == 'hotp':
        new_counter = verify_hotp(secret, otp, user['hotp_counter'])
        if new_counter > 0:
            is_valid = True
            update_hotp_counter(user_id, new_counter)

    elif technique == 'math':
        is_valid = verify_math_otp(secret, otp)

    elif technique == 'sha256':
        is_valid = verify_sha256_otp(secret, otp)

    elif technique == 'skey':
        skey_index = user['skey_index']
        if skey_index >= 0:
            is_valid = verify_skey_otp(secret, otp, skey_index)
            if is_valid:
                update_skey_index(user_id, skey_index - 1)

    elif technique == 'random':
        # For random OTP: verify against stored session
        session = get_active_otp(user_id, 'random')
        if session:
            stored_hash = session['otp_hash']
            submitted_hash = hashlib.sha256(otp.encode()).hexdigest()
            is_valid = (stored_hash == submitted_hash)

    # ─── Handle result ───
    if is_valid:
        # Mark OTP as used (replay protection)
        mark_otp_used(user_id, otp_hash, technique)

        # Reset rate limit
        record_success(user_id)

        # Log success
        log_audit(user_id, technique, True, ip_address)

        # Create JWT token
        jwt_token = create_token(user_id, user['username'])

        return api_response(True, {
            'jwt_token': jwt_token,
            'user_id': user_id,
            'username': user['username'],
            'technique': technique,
            'phone_number': user.get('phone_number', '')
        }, "OTP verified successfully. Welcome!")
    else:
        # Record failure
        is_locked, lock_seconds, new_fail_count = record_failure(user_id)

        # Log failure
        log_audit(user_id, technique, False, ip_address)

        max_attempts = get_max_attempts()
        attempts_used = new_fail_count % max_attempts if new_fail_count % max_attempts != 0 else max_attempts

        response_data = {
            'fail_count': new_fail_count,
            'attempts_used': attempts_used,
            'max_attempts': max_attempts
        }

        if is_locked:
            response_data['locked'] = True
            response_data['locked_seconds'] = lock_seconds
            return api_response(False, response_data,
                              f"Invalid OTP. Account locked for {lock_seconds} seconds.", status_code=429)

        return api_response(False, response_data,
                          f"Invalid OTP. {max_attempts - attempts_used} attempts remaining.", status_code=401)


# ═══════════════════════════════════════════════════════════════════
# OTP GENERATION ENDPOINTS
# ═══════════════════════════════════════════════════════════════════

@app.route('/api/generate-login-otp/<technique>/<int:user_id>', methods=['GET'])
def generate_login_otp_route(technique, user_id):
    """
    Generate an OTP for login verification (no JWT required).
    This is used during login step 2 when user doesn't have a JWT yet.
    Only generates the OTP — doesn't reveal the secret key.
    """
    technique = technique.lower()
    valid_techniques = ['totp', 'hotp', 'math', 'sha256', 'skey', 'random']

    if technique not in valid_techniques:
        return api_response(False, message=f"Invalid technique: {technique}", status_code=400)

    # Check rate limit to prevent abuse
    is_locked, remaining, fail_count = check_rate_limit(user_id)
    if is_locked:
        return api_response(False, {
            'locked': True, 'locked_seconds': remaining
        }, f"Account locked. Try again in {remaining} seconds.", status_code=429)

    user = get_user_by_id(user_id)
    if not user:
        return api_response(False, message="User not found", status_code=404)

    secret = user['secret_key']
    otp = None
    expires_in = 30

    if technique == 'totp':
        otp = generate_totp(secret)
        expires_in = get_totp_remaining_seconds()
    elif technique == 'hotp':
        otp = generate_hotp(secret, user['hotp_counter'])
        expires_in = -1
    elif technique == 'math':
        otp = generate_math_otp(secret)
        expires_in = 60
    elif technique == 'sha256':
        otp = generate_sha256_otp(secret)
        expires_in = 60
    elif technique == 'skey':
        skey_index = user['skey_index']
        if skey_index < 0:
            return api_response(False, message="S/KEY chain exhausted.", status_code=400)
        otp = get_skey_otp(secret, skey_index)
        expires_in = -1
    elif technique == 'random':
        otp = generate_random_otp()
        expires_in = 300
        otp_hash = hashlib.sha256(otp.encode()).hexdigest()
        store_otp_session(user_id, otp_hash, 'random', time.time() + expires_in)

    info = get_technique_info(technique)

    phone_number = user.get('phone_number', '')
    if phone_number:
        print(f"\n[SMS GATEWAY SIMULATION] =================================")
        print(f"  Sending SMS to: {phone_number}")
        print(f"  Message: Your RVCE Secure OTP is {otp} ({technique.upper()}).")
        if expires_in > 0:
            print(f"  Expires in: {expires_in} seconds.")
        print(f"==========================================================\n")

    return api_response(True, {
        'otp': otp,
        'technique': technique,
        'technique_name': info.get('name', technique),
        'expires_in': expires_in,
        'generated_at': time.time(),
        'algorithm_used': info.get('algorithm', 'Unknown'),
        'phone_number': phone_number,
        'sms_status': True,
        'sms_message': "SMS simulated successfully"
    }, f"OTP generated using {info.get('name', technique)}")


@app.route('/api/generate/<technique>/<int:user_id>', methods=['GET'])
@token_required
def generate_otp_route(current_user, technique, user_id):
    """
    Generate an OTP for the specified technique.

    Returns: { otp, technique, expires_in, generated_at, algorithm_used }
    """
    technique = technique.lower()
    valid_techniques = ['totp', 'hotp', 'math', 'sha256', 'skey', 'random']

    if technique not in valid_techniques:
        return api_response(False, message=f"Invalid technique: {technique}", status_code=400)

    user = get_user_by_id(user_id)
    if not user:
        return api_response(False, message="User not found", status_code=404)

    secret = user['secret_key']
    otp = None
    expires_in = 30  # default

    if technique == 'totp':
        otp = generate_totp(secret)
        expires_in = get_totp_remaining_seconds()

    elif technique == 'hotp':
        otp = generate_hotp(secret, user['hotp_counter'])
        expires_in = -1  # No expiry for HOTP

    elif technique == 'math':
        otp = generate_math_otp(secret)
        expires_in = 60

    elif technique == 'sha256':
        otp = generate_sha256_otp(secret)
        expires_in = 60

    elif technique == 'skey':
        skey_index = user['skey_index']
        if skey_index < 0:
            return api_response(False, message="S/KEY chain exhausted. Please regenerate.", status_code=400)
        otp = get_skey_otp(secret, skey_index)
        expires_in = -1  # No expiry, counter-based

    elif technique == 'random':
        otp = generate_random_otp()
        expires_in = 300  # 5 minutes

        # Store in database for later verification
        otp_hash = hashlib.sha256(otp.encode()).hexdigest()
        store_otp_session(user_id, otp_hash, 'random', time.time() + expires_in)

    # Get technique info
    info = get_technique_info(technique)

    return api_response(True, {
        'otp': otp,
        'technique': technique,
        'technique_name': info.get('name', technique),
        'expires_in': expires_in,
        'generated_at': time.time(),
        'algorithm_used': info.get('algorithm', 'Unknown'),
        'complexity': info.get('complexity', 'Unknown'),
        'security_score': info.get('security_score', 0),
        'skey_remaining': user['skey_index'] if technique == 'skey' else None,
        'hotp_counter': user['hotp_counter'] if technique == 'hotp' else None
    }, f"OTP generated using {info.get('name', technique)}")


# ═══════════════════════════════════════════════════════════════════
# BENCHMARK ENDPOINT
# ═══════════════════════════════════════════════════════════════════

# Store benchmark results for async retrieval
benchmark_results = {}
benchmark_lock = threading.Lock()


@app.route('/api/benchmark', methods=['GET'])
@token_required
def benchmark_route(current_user):
    """
    Run benchmark for all 6 techniques (1000 iterations each).
    Runs in a background thread to avoid blocking.
    """
    user_id = current_user['user_id']
    user = get_user_by_id(user_id)

    if not user:
        return api_response(False, message="User not found", status_code=404)

    # Check if benchmark is already running
    with benchmark_lock:
        if user_id in benchmark_results and benchmark_results[user_id].get('status') == 'running':
            return api_response(True, {
                'status': 'running',
                'message': 'Benchmark is still running...'
            }, "Benchmark in progress")

    # Run benchmark in background thread
    def run_bg():
        with benchmark_lock:
            benchmark_results[user_id] = {'status': 'running'}

        try:
            results = run_benchmark(user['secret_key'])
            with benchmark_lock:
                benchmark_results[user_id] = {
                    'status': 'complete',
                    'results': results,
                    'completed_at': time.time()
                }
        except Exception as e:
            with benchmark_lock:
                benchmark_results[user_id] = {
                    'status': 'error',
                    'message': str(e)
                }

    thread = threading.Thread(target=run_bg, daemon=True)
    thread.start()

    # Wait briefly to see if it completes quickly
    thread.join(timeout=5)

    with benchmark_lock:
        result = benchmark_results.get(user_id, {})

    if result.get('status') == 'complete':
        return api_response(True, {
            'status': 'complete',
            'results': result['results']
        }, "Benchmark completed")
    else:
        return api_response(True, {
            'status': 'running',
            'message': 'Benchmark started. Poll /api/benchmark/status for results.'
        }, "Benchmark started in background")


@app.route('/api/benchmark/status', methods=['GET'])
@token_required
def benchmark_status(current_user):
    """Check status of a running benchmark."""
    user_id = current_user['user_id']

    with benchmark_lock:
        result = benchmark_results.get(user_id)

    if not result:
        return api_response(False, message="No benchmark running", status_code=404)

    return api_response(True, result, f"Benchmark status: {result.get('status', 'unknown')}")


@app.route('/api/benchmark/complexity', methods=['GET'])
@token_required
def complexity_benchmark_route(current_user):
    """Run complexity benchmark (100 iterations per key length per algorithm)."""
    try:
        results = run_complexity_benchmark(iterations=100)
        return api_response(True, {'results': results}, "Complexity benchmark completed successfully")
    except Exception as e:
        return api_response(False, message=f"Complexity benchmark failed: {str(e)}", status_code=500)


# ═══════════════════════════════════════════════════════════════════
# DASHBOARD ENDPOINTS
# ═══════════════════════════════════════════════════════════════════

@app.route('/api/audit-logs/<int:user_id>', methods=['GET'])
@token_required
def audit_logs_route(current_user, user_id):
    """Get the last 20 audit log entries for a user."""
    logs = get_audit_logs(user_id, limit=20)
    return api_response(True, {'logs': logs}, f"Found {len(logs)} audit log entries")


@app.route('/api/stats', methods=['GET'])
@token_required
def stats_route(current_user):
    """Get global system statistics."""
    stats = get_stats()
    return api_response(True, stats, "System statistics retrieved")


# ═══════════════════════════════════════════════════════════════════
# BACKUP CODES ENDPOINTS
# ═══════════════════════════════════════════════════════════════════

@app.route('/api/backup-codes/<int:user_id>', methods=['POST'])
@token_required
def generate_backup_codes(current_user, user_id):
    """
    Generate 8 one-time backup codes using S/KEY hash chain.
    Each code is a 8-character alphanumeric string.
    """
    user = get_user_by_id(user_id)
    if not user:
        return api_response(False, message="User not found", status_code=404)

    secret = user['secret_key']

    # Generate hash chain for backup codes
    chain = generate_skey_chain(secret + "_backup", chain_length=8)

    # Create backup codes (8-char alphanumeric)
    codes = []
    code_hashes = []

    for i, otp in enumerate(chain):
        # Create a more readable backup code format (XXXX-XXXX)
        raw = hashlib.sha256(f"{secret}_backup_{i}_{otp}".encode()).hexdigest()[:8].upper()
        code = f"{raw[:4]}-{raw[4:]}"
        code_hash = hashlib.sha256(code.encode()).hexdigest()

        codes.append({
            'index': i,
            'code': code,
            'used': False
        })
        code_hashes.append((code_hash, i))

    # Store hashes in database
    store_backup_codes(user_id, code_hashes)

    return api_response(True, {
        'codes': codes,
        'total': len(codes),
        'note': 'Each code can only be used once. Store them safely!'
    }, "Backup codes generated successfully")


@app.route('/api/backup-codes/<int:user_id>', methods=['GET'])
@token_required
def get_backup_codes_route(current_user, user_id):
    """Get existing backup codes (shows used status but not the actual codes)."""
    codes = get_backup_codes(user_id)

    return api_response(True, {
        'codes': [{
            'index': c['code_index'],
            'used': bool(c['used'])
        } for c in codes],
        'total': len(codes),
        'used_count': sum(1 for c in codes if c['used'])
    }, f"Found {len(codes)} backup codes")


@app.route('/api/verify-backup', methods=['POST'])
@token_required
def verify_backup_code(current_user):
    """Verify and consume a backup code."""
    data = request.get_json()

    if not data or not data.get('user_id') or not data.get('code'):
        return api_response(False, message="user_id and code are required", status_code=400)

    user_id = data['user_id']
    code = data['code'].strip().upper()
    code_hash = hashlib.sha256(code.encode()).hexdigest()

    if use_backup_code(user_id, code_hash):
        return api_response(True, message="Backup code verified and consumed")
    else:
        return api_response(False, message="Invalid or already used backup code", status_code=401)


# ═══════════════════════════════════════════════════════════════════
# TECHNIQUE INFO ENDPOINT
# ═══════════════════════════════════════════════════════════════════

@app.route('/api/techniques', methods=['GET'])
def get_techniques():
    """Get detailed info about all 6 OTP techniques."""
    info = get_all_techniques_info()
    return api_response(True, {'techniques': info}, "All technique information retrieved")


# ═══════════════════════════════════════════════════════════════════
# HEALTH CHECK
# ═══════════════════════════════════════════════════════════════════

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return api_response(True, {
        'status': 'healthy',
        'version': '1.0.0',
        'project': 'RVCE OTP & Secure Token Generation System'
    }, "Server is running")


# ═══════════════════════════════════════════════════════════════════
# RUN SERVER
# ═══════════════════════════════════════════════════════════════════

if __name__ == '__main__':
    print("=" * 60)
    print("  RVCE OTP & Secure Token Generation System")
    print("  DAA Project — Backend Server")
    print("=" * 60)
    print(f"  Server: http://localhost:5000")
    print(f"  API Docs: http://localhost:5000/api/health")
    print("=" * 60)

    app.run(debug=True, host='0.0.0.0', port=5000)
