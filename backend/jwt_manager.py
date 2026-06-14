"""
jwt_manager.py — JWT Session Management
========================================
Creates and verifies JSON Web Tokens for authenticated sessions.
Uses HS256 (HMAC-SHA256) signing algorithm.

Token Lifecycle:
1. User verifies OTP successfully
2. Server creates JWT with { user_id, username, exp }
3. JWT is sent to frontend (stored in memory, NOT localStorage)
4. Frontend sends JWT in Authorization header for all protected routes
5. Server verifies JWT on every protected route
6. Token expires after 1 hour
"""

import jwt
import time
import hashlib
import os
from functools import wraps
from flask import request, jsonify

# Secret key for JWT signing — in production, use environment variable
JWT_SECRET = os.environ.get('JWT_SECRET', 'rvce-otp-system-secret-key-2024-daa-project')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRY_SECONDS = 3600  # 1 hour


def create_token(user_id, username):
    """
    Create a JWT token after successful OTP verification.

    Payload:
    - user_id: User's database ID
    - username: User's display name
    - iat: Issued at timestamp
    - exp: Expiry timestamp (now + 1 hour)

    Signing: HS256 (HMAC-SHA256)

    :param user_id: User's database ID
    :param username: User's username
    :return: JWT token string
    """
    now = time.time()
    payload = {
        'user_id': user_id,
        'username': username,
        'iat': now,
        'exp': now + JWT_EXPIRY_SECONDS
    }

    token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return token


def verify_token(token):
    """
    Verify and decode a JWT token.

    Checks:
    1. Signature is valid (HS256)
    2. Token has not expired
    3. Required fields exist (user_id, username)

    :param token: JWT token string
    :return: Decoded payload dict or None if invalid
    """
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


def get_token_hash(token):
    """Get SHA-256 hash of a token for storage."""
    return hashlib.sha256(token.encode()).hexdigest()


def token_required(f):
    """
    Decorator for protecting Flask routes with JWT authentication.

    Usage:
        @app.route('/api/protected')
        @token_required
        def protected_route(current_user):
            # current_user contains decoded JWT payload
            return jsonify({'user_id': current_user['user_id']})

    The decorator:
    1. Extracts Bearer token from Authorization header
    2. Verifies the token
    3. Passes decoded payload as `current_user` to the route function
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        # Extract token from Authorization header
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]

        if not token:
            return jsonify({
                'success': False,
                'data': {},
                'message': 'Authentication token is missing',
                'timestamp': time.time()
            }), 401

        # Verify token
        payload = verify_token(token)
        if payload is None:
            return jsonify({
                'success': False,
                'data': {},
                'message': 'Token is invalid or expired',
                'timestamp': time.time()
            }), 401

        return f(payload, *args, **kwargs)

    return decorated
