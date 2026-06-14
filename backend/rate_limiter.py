"""
rate_limiter.py — Rate Limiting & Account Lockout
==================================================
Implements progressive lockout to prevent brute-force OTP attacks.

Lockout Tiers:
──────────────
  3 consecutive fails  → Lock for 1 minute
  6 consecutive fails  → Lock for 5 minutes
  9 consecutive fails  → Lock for 30 minutes

After successful verification, the fail counter resets to 0.
"""

import time
from database import get_rate_limit, update_rate_limit, reset_rate_limit


# Lockout tiers: (fail_threshold, lockout_seconds)
LOCKOUT_TIERS = [
    (3, 60),      # 3 fails → 1 minute
    (6, 300),     # 6 fails → 5 minutes
    (9, 1800),    # 9 fails → 30 minutes
]


def check_rate_limit(user_id):
    """
    Check if a user is currently locked out.

    :param user_id: User's database ID
    :return: (is_locked: bool, seconds_remaining: int, fail_count: int)
    """
    rate_info = get_rate_limit(user_id)

    if rate_info is None:
        return False, 0, 0

    fail_count = rate_info['fail_count']
    locked_until = rate_info['locked_until']
    now = time.time()

    # Check if currently locked
    if locked_until > now:
        remaining = int(locked_until - now)
        return True, remaining, fail_count

    return False, 0, fail_count


def record_failure(user_id):
    """
    Record a failed OTP attempt and apply lockout if threshold reached.

    :param user_id: User's database ID
    :return: (is_locked: bool, seconds_remaining: int, fail_count: int)
    """
    rate_info = get_rate_limit(user_id)

    if rate_info is None:
        return False, 0, 0

    new_fail_count = rate_info['fail_count'] + 1

    # Determine lockout duration based on fail count
    lockout_duration = 0
    for threshold, duration in LOCKOUT_TIERS:
        if new_fail_count >= threshold:
            lockout_duration = duration

    locked_until = time.time() + lockout_duration if lockout_duration > 0 else 0

    update_rate_limit(user_id, new_fail_count, locked_until)

    if lockout_duration > 0:
        return True, lockout_duration, new_fail_count
    return False, 0, new_fail_count


def record_success(user_id):
    """
    Reset fail counter after successful OTP verification.

    :param user_id: User's database ID
    """
    reset_rate_limit(user_id)


def get_max_attempts():
    """Return the first lockout threshold (for display on frontend)."""
    return LOCKOUT_TIERS[0][0] if LOCKOUT_TIERS else 3


def get_lockout_info(fail_count):
    """
    Get lockout information for a given fail count.

    :param fail_count: Current number of consecutive failures
    :return: dict with lockout tier details
    """
    current_tier = None
    next_tier = None

    for i, (threshold, duration) in enumerate(LOCKOUT_TIERS):
        if fail_count >= threshold:
            current_tier = {'threshold': threshold, 'duration': duration}
        elif next_tier is None:
            next_tier = {'threshold': threshold, 'duration': duration}

    return {
        'fail_count': fail_count,
        'current_tier': current_tier,
        'next_tier': next_tier,
        'attempts_until_next_lock': next_tier['threshold'] - fail_count if next_tier else 0
    }
