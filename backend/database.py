"""
database.py — SQLite Database Setup & Query Functions
=====================================================
Handles all database operations for the OTP system.
Tables: users, otp_sessions, audit_logs, jwt_tokens
"""

import sqlite3
import os
import time
from contextlib import contextmanager

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'otp_system.db')


@contextmanager
def get_db():
    """Context manager for database connections with row factory."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    """Initialize database with all required tables."""
    with get_db() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                secret_key TEXT NOT NULL,
                phone_number TEXT,
                hotp_counter INTEGER DEFAULT 0,
                skey_index INTEGER DEFAULT 9,
                created_at REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS otp_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                otp_hash TEXT NOT NULL,
                technique TEXT NOT NULL,
                created_at REAL NOT NULL,
                expires_at REAL NOT NULL,
                used INTEGER DEFAULT 0,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                technique TEXT NOT NULL,
                success INTEGER NOT NULL,
                ip_address TEXT DEFAULT '127.0.0.1',
                fail_count INTEGER DEFAULT 0,
                created_at REAL NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS jwt_tokens (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                token_hash TEXT NOT NULL,
                expires_at REAL NOT NULL,
                created_at REAL NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS backup_codes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                code_hash TEXT NOT NULL,
                code_index INTEGER NOT NULL,
                used INTEGER DEFAULT 0,
                created_at REAL NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS rate_limits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER UNIQUE NOT NULL,
                fail_count INTEGER DEFAULT 0,
                last_fail_at REAL DEFAULT 0,
                locked_until REAL DEFAULT 0,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );
        """)
        # Dynamic migration for existing databases
        try:
            conn.execute("ALTER TABLE users ADD COLUMN phone_number TEXT")
        except sqlite3.OperationalError:
            pass
    print("[DB] Database initialized successfully.")


# ─── User Operations ──────────────────────────────────────────────

def create_user(username, password_hash, secret_key, phone_number=None):
    """Create a new user and return their ID."""
    with get_db() as conn:
        cursor = conn.execute(
            "INSERT INTO users (username, password_hash, secret_key, phone_number, created_at) VALUES (?, ?, ?, ?, ?)",
            (username, password_hash, secret_key, phone_number or '', time.time())
        )
        user_id = cursor.lastrowid

        # Initialize rate limit record
        conn.execute(
            "INSERT INTO rate_limits (user_id, fail_count) VALUES (?, 0)",
            (user_id,)
        )

        return user_id


def get_user_by_username(username):
    """Fetch a user by username. Returns dict or None."""
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE username = ?", (username,)
        ).fetchone()
        return dict(row) if row else None


def get_user_by_id(user_id):
    """Fetch a user by ID. Returns dict or None."""
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE id = ?", (user_id,)
        ).fetchone()
        return dict(row) if row else None


def update_hotp_counter(user_id, new_counter):
    """Increment HOTP counter for a user."""
    with get_db() as conn:
        conn.execute(
            "UPDATE users SET hotp_counter = ? WHERE id = ?",
            (new_counter, user_id)
        )


def update_skey_index(user_id, new_index):
    """Update S/KEY chain index for a user."""
    with get_db() as conn:
        conn.execute(
            "UPDATE users SET skey_index = ? WHERE id = ?",
            (new_index, user_id)
        )


# ─── OTP Session Operations ──────────────────────────────────────

def store_otp_session(user_id, otp_hash, technique, expires_at):
    """Store a generated OTP session for replay protection."""
    with get_db() as conn:
        conn.execute(
            "INSERT INTO otp_sessions (user_id, otp_hash, technique, created_at, expires_at) VALUES (?, ?, ?, ?, ?)",
            (user_id, otp_hash, technique, time.time(), expires_at)
        )


def check_otp_used(user_id, otp_hash, technique):
    """Check if an OTP has already been used (replay protection)."""
    with get_db() as conn:
        row = conn.execute(
            "SELECT id FROM otp_sessions WHERE user_id = ? AND otp_hash = ? AND technique = ? AND used = 1",
            (user_id, otp_hash, technique)
        ).fetchone()
        return row is not None


def mark_otp_used(user_id, otp_hash, technique):
    """Mark an OTP as used."""
    with get_db() as conn:
        conn.execute(
            "UPDATE otp_sessions SET used = 1 WHERE user_id = ? AND otp_hash = ? AND technique = ?",
            (user_id, otp_hash, technique)
        )


def get_active_otp(user_id, technique):
    """Get the most recent unexpired, unused OTP session for a user+technique."""
    with get_db() as conn:
        row = conn.execute(
            """SELECT * FROM otp_sessions
               WHERE user_id = ? AND technique = ? AND used = 0 AND expires_at > ?
               ORDER BY created_at DESC LIMIT 1""",
            (user_id, technique, time.time())
        ).fetchone()
        return dict(row) if row else None


# ─── Audit Log Operations ────────────────────────────────────────

def log_audit(user_id, technique, success, ip_address='127.0.0.1'):
    """Log an authentication attempt."""
    # Get current fail count
    fail_count = 0
    if not success:
        with get_db() as conn:
            row = conn.execute(
                "SELECT fail_count FROM rate_limits WHERE user_id = ?", (user_id,)
            ).fetchone()
            fail_count = dict(row)['fail_count'] if row else 0

    with get_db() as conn:
        conn.execute(
            "INSERT INTO audit_logs (user_id, technique, success, ip_address, fail_count, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (user_id, technique, 1 if success else 0, ip_address, fail_count, time.time())
        )


def get_audit_logs(user_id, limit=20):
    """Get the last N audit log entries for a user."""
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM audit_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
            (user_id, limit)
        ).fetchall()
        return [dict(row) for row in rows]


# ─── Stats Operations ────────────────────────────────────────────

def get_stats():
    """Get global system statistics."""
    with get_db() as conn:
        total_users = conn.execute("SELECT COUNT(*) as c FROM users").fetchone()['c']
        total_attempts = conn.execute("SELECT COUNT(*) as c FROM audit_logs").fetchone()['c']

        success_count = conn.execute(
            "SELECT COUNT(*) as c FROM audit_logs WHERE success = 1"
        ).fetchone()['c']

        success_rate = round((success_count / total_attempts * 100), 2) if total_attempts > 0 else 0

        most_used = conn.execute(
            "SELECT technique, COUNT(*) as c FROM audit_logs GROUP BY technique ORDER BY c DESC LIMIT 1"
        ).fetchone()

        return {
            'total_users': total_users,
            'total_attempts': total_attempts,
            'success_rate': success_rate,
            'most_used_technique': most_used['technique'] if most_used else 'N/A'
        }


# ─── JWT Token Operations ────────────────────────────────────────

def store_jwt_token(user_id, token_hash, expires_at):
    """Store a JWT token hash."""
    with get_db() as conn:
        conn.execute(
            "INSERT INTO jwt_tokens (user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)",
            (user_id, token_hash, expires_at, time.time())
        )


# ─── Backup Code Operations ──────────────────────────────────────

def store_backup_codes(user_id, code_hashes):
    """Store backup code hashes. code_hashes is a list of (hash, index) tuples."""
    with get_db() as conn:
        # Delete old backup codes for this user
        conn.execute("DELETE FROM backup_codes WHERE user_id = ?", (user_id,))
        for code_hash, index in code_hashes:
            conn.execute(
                "INSERT INTO backup_codes (user_id, code_hash, code_index, created_at) VALUES (?, ?, ?, ?)",
                (user_id, code_hash, index, time.time())
            )


def get_backup_codes(user_id):
    """Get all backup codes for a user."""
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM backup_codes WHERE user_id = ? ORDER BY code_index",
            (user_id,)
        ).fetchall()
        return [dict(row) for row in rows]


def use_backup_code(user_id, code_hash):
    """Mark a backup code as used. Returns True if code was valid and unused."""
    with get_db() as conn:
        row = conn.execute(
            "SELECT id FROM backup_codes WHERE user_id = ? AND code_hash = ? AND used = 0",
            (user_id, code_hash)
        ).fetchone()
        if row:
            conn.execute(
                "UPDATE backup_codes SET used = 1 WHERE id = ?", (row['id'],)
            )
            return True
        return False


# ─── Rate Limit Operations ───────────────────────────────────────

def get_rate_limit(user_id):
    """Get rate limit info for a user."""
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM rate_limits WHERE user_id = ?", (user_id,)
        ).fetchone()
        return dict(row) if row else None


def update_rate_limit(user_id, fail_count, locked_until=0):
    """Update rate limit for a user."""
    with get_db() as conn:
        conn.execute(
            "UPDATE rate_limits SET fail_count = ?, last_fail_at = ?, locked_until = ? WHERE user_id = ?",
            (fail_count, time.time(), locked_until, user_id)
        )


def reset_rate_limit(user_id):
    """Reset fail count after successful login."""
    with get_db() as conn:
        conn.execute(
            "UPDATE rate_limits SET fail_count = 0, locked_until = 0 WHERE user_id = ?",
            (user_id,)
        )


if __name__ == '__main__':
    init_db()
    print(f"[DB] Database created at: {DB_PATH}")
