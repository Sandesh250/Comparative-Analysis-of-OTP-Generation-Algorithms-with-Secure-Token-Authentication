"""
benchmark.py — OTP Technique Benchmarking Engine
=================================================
Runs each OTP generation technique 1000 times and measures
average, min, and max execution times for DAA comparison.

This module is critical for the Design and Analysis of Algorithms
project as it provides empirical evidence of time complexity.
"""

import time
from otp_engine import (
    generate_totp,
    generate_hotp,
    generate_math_otp,
    generate_sha256_otp,
    generate_skey_chain,
    generate_random_otp,
    get_complexity,
    get_security_score
)


def run_benchmark(secret, iterations=1000):
    """
    Run benchmark for all 6 OTP techniques.

    For each technique:
    1. Run `iterations` times (default 1000)
    2. Measure each run using time.perf_counter() (nanosecond precision)
    3. Calculate avg, min, max times in milliseconds
    4. Include complexity and security metadata

    Time Complexity of Benchmark itself: O(k × n)
      - k = number of techniques (6)
      - n = iterations (1000)
      - Total calls: 6000 OTP generations

    :param secret: User's secret key for OTP generation
    :param iterations: Number of runs per technique (default 1000)
    :return: List of result dicts sorted by avg_time_ms (ascending)
    """
    results = []
    techniques = ['totp', 'hotp', 'math', 'sha256', 'skey', 'random']

    for technique in techniques:
        times = []

        for i in range(iterations):
            start = time.perf_counter()

            # ─── Call the appropriate generation function ───
            if technique == 'totp':
                generate_totp(secret)
            elif technique == 'hotp':
                generate_hotp(secret, i)  # Use iteration as counter
            elif technique == 'math':
                generate_math_otp(secret)
            elif technique == 'sha256':
                generate_sha256_otp(secret)
            elif technique == 'skey':
                generate_skey_chain(secret, 10)
            elif technique == 'random':
                generate_random_otp()

            end = time.perf_counter()
            elapsed_ms = (end - start) * 1000  # Convert to milliseconds
            times.append(elapsed_ms)

        # ─── Calculate statistics ───
        avg_time = sum(times) / len(times)
        min_time = min(times)
        max_time = max(times)

        # Standard deviation for additional analysis
        variance = sum((t - avg_time) ** 2 for t in times) / len(times)
        std_dev = variance ** 0.5

        results.append({
            'technique': technique,
            'avg_time_ms': round(avg_time, 4),
            'min_time_ms': round(min_time, 4),
            'max_time_ms': round(max_time, 4),
            'std_dev_ms': round(std_dev, 4),
            'iterations': iterations,
            'complexity': get_complexity(technique),
            'security_score': get_security_score(technique)
        })

    # Sort by average time (fastest first)
    results.sort(key=lambda x: x['avg_time_ms'])

    return results


def run_single_benchmark(technique, secret, iterations=1000):
    """
    Run benchmark for a single technique.

    :param technique: OTP technique name
    :param secret: User's secret key
    :param iterations: Number of runs
    :return: Result dict
    """
    times = []

    for i in range(iterations):
        start = time.perf_counter()

        if technique == 'totp':
            generate_totp(secret)
        elif technique == 'hotp':
            generate_hotp(secret, i)
        elif technique == 'math':
            generate_math_otp(secret)
        elif technique == 'sha256':
            generate_sha256_otp(secret)
        elif technique == 'skey':
            generate_skey_chain(secret, 10)
        elif technique == 'random':
            generate_random_otp()

        end = time.perf_counter()
        times.append((end - start) * 1000)

    avg_time = sum(times) / len(times)

    return {
        'technique': technique,
        'avg_time_ms': round(avg_time, 4),
        'min_time_ms': round(min(times), 4),
        'max_time_ms': round(max(times), 4),
        'iterations': iterations,
        'complexity': get_complexity(technique),
        'security_score': get_security_score(technique)
    }
def run_complexity_benchmark(iterations=100):
    """
    Run each algorithm with increasing key lengths (8, 16, 32, 64, 128 bytes)
    to measure empirical time complexity.
    """
    import random
    results = {}
    techniques = ['totp', 'hotp', 'math', 'sha256', 'skey', 'random']
    key_lengths = [8, 16, 32, 64, 128]
    b32_chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"

    for tech in techniques:
        results[tech] = []

    for length in key_lengths:
        # Generate a valid base32 string of this length
        secret_b32 = "".join(random.choice(b32_chars) for _ in range(length))

        for tech in techniques:
            times = []
            for i in range(iterations):
                start = time.perf_counter()
                
                if tech == 'totp':
                    generate_totp(secret_b32)
                elif tech == 'hotp':
                    generate_hotp(secret_b32, i)
                elif tech == 'math':
                    generate_math_otp(secret_b32)
                elif tech == 'sha256':
                    generate_sha256_otp(secret_b32)
                elif tech == 'skey':
                    generate_skey_chain(secret_b32, 10)
                elif tech == 'random':
                    generate_random_otp()

                end = time.perf_counter()
                times.append((end - start) * 1000)

            avg_time = sum(times) / len(times)
            results[tech].append({
                'key_length': length,
                'time_ms': round(avg_time, 5)
            })

    return results



if __name__ == '__main__':
    import pyotp

    # Generate a test secret
    test_secret = pyotp.random_base32()
    print(f"Benchmarking with secret: {test_secret}")
    print(f"Running 1000 iterations per technique...\n")

    results = run_benchmark(test_secret)

    print(f"{'Technique':<12} {'Avg (ms)':<12} {'Min (ms)':<12} {'Max (ms)':<12} {'Complexity':<30} {'Security'}")
    print("─" * 100)
    for r in results:
        print(f"{r['technique']:<12} {r['avg_time_ms']:<12} {r['min_time_ms']:<12} {r['max_time_ms']:<12} {r['complexity']:<30} {r['security_score']}/10")
