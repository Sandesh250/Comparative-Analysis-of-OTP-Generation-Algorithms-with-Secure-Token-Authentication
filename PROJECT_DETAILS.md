# Comparative Analysis of OTP Generation Algorithms with Secure Token Authentication
## Comprehensive Project Reference Manual & Architecture Details

This reference manual documents the entire architecture, data schemas, API specifications, and Design and Analysis of Algorithms (DAA) academic foundations of the **RVCE SecureGuard** cryptography laboratory application.

---

## 📂 Project Structure & Directory Mapping

The codebase is organized into two primary segments: a **Flask REST API Backend** and a **Vite/React Frontend Client**.

```
📁 Comparative Analysis of OTP Generation Algorithms...
├── 📁 backend
│   ├── app.py             # Main Flask server & API routes
│   ├── database.py        # SQLite connection manager & query functions
│   ├── otp_engine.py      # Core implementations of the 6 OTP algorithms
│   ├── benchmark.py       # Performance testing engine (iterations tester)
│   ├── rate_limiter.py    # Request threshold throttling (Brute-force protection)
│   ├── jwt_manager.py     # Session token provisioning & state signatures
│   ├── otp_system.db      # SQLite database file
│   └── requirements.txt   # Python project dependencies
│
└── 📁 frontend
    ├── package.json       # Node dependency manager
    ├── vite.config.js     # Bundler configuration
    ├── 📁 src
    │   ├── main.jsx       # DOM mount initialization point
    │   ├── App.jsx        # App component & client-side routes
    │   ├── index.css      # Core global stylesheet
    │   ├── 📁 pages       # Router screen views
    │   │   ├── LandingPage.jsx   # Project landing page & intro
    │   │   ├── Login.jsx         # Credentials verification screen
    │   │   ├── Register.jsx      # Seed & user provisioning screen
    │   │   ├── OTPPage.jsx       # 2FA entry & simulated SMS banner screen
    │   │   ├── Dashboard.jsx     # Benchmark/Audit/Codes dashboard screen
    │   │   └── Documentation.jsx # Dedicated algorithm handbook & interactive simulator
    │   │
    │   ├── 📁 components  # Reusable UI widgets & animations
    │   │   ├── GooeyNav.jsx       # Modern bubble nav (React Bits variant)
    │   │   ├── AuditLog.jsx       # Tab view displaying SQL audit history
    │   │   ├── BenchmarkChart.jsx # Interactive charts showing execution latency
    │   │   ├── BackupCodes.jsx    # Recovery token generator
    │   │   └── TargetCursor.jsx   # Custom GSAP snapping mouse cursor
    │   │
    │   └── 📁 utils
    │       └── api.js     # Fetch Client interface (API wrapper)
```

---

## 🗄️ Database Architecture (SQLite Schema)

All persistent tables are handled via `database.py`. Dynamic indexes are implemented for efficiency and verification checks.

```mermaid
erDiagram
    USERS ||--o{ OTP_SESSIONS : generates
    USERS ||--o{ AUDIT_LOGS : records
    USERS ||--o{ JWT_TOKENS : signs
    USERS ||--o{ BACKUP_CODES : provisions
    USERS ||--|| RATE_LIMITS : restricts

    USERS {
        int id PK
        string username UNIQUE
        string password_hash
        string secret_key
        string phone_number
        int hotp_counter
        int skey_index
        real created_at
    }
    OTP_SESSIONS {
        int id PK
        int user_id FK
        string otp_hash
        string technique
        real created_at
        real expires_at
        int used
    }
    AUDIT_LOGS {
        int id PK
        int user_id FK
        string technique
        int success
        string ip_address
        int fail_count
        real created_at
    }
    JWT_TOKENS {
        int id PK
        int user_id FK
        string token_hash
        real expires_at
        real created_at
    }
    BACKUP_CODES {
        int id PK
        int user_id FK
        string code_hash
        int code_index
        int used
        real created_at
    }
    RATE_LIMITS {
        int id PK
        int user_id FK
        int fail_count
        real last_fail_at
        real locked_until
    }
```

---

## ⚙️ Backend API Endpoints (Specification)

All endpoints output standardized JSON objects: `{ success: boolean, data: {}, message: string }`.

| Endpoint | Method | Authentication | Description |
| :--- | :--- | :--- | :--- |
| `/api/register` | `POST` | Public | Register credentials, phone number, and generate a Base32 seed. |
| `/api/login` | `POST` | Public | Verify username/password. Triggers 2FA challenge. |
| `/api/generate-login-otp/<tech>/<id>` | `GET` | Public | Generate a pre-login challenge token (prints simulation to console log). |
| `/api/verify-otp` | `POST` | Public | Verify the 6-digit challenge token. If successful, issues JWT token. |
| `/api/generate/<tech>/<id>` | `GET` | Private (JWT) | Generate a secure live OTP in the authenticated dashboard. |
| `/api/benchmark` | `GET` | Private (JWT) | Runs 1000 generation iterations of all 6 algorithms to log speeds. |
| `/api/benchmark/status` | `GET` | Private (JWT) | Check the status of current background benchmark threads. |
| `/api/stats` | `GET` | Private (JWT) | Fetch global data (total users, attempts, success rates). |
| `/api/audit-logs/<id>` | `GET` | Private (JWT) | Retrieve security logging trails for audit checks. |
| `/api/backup-codes/<id>` | `POST` | Private (JWT) | Generate a new Lamport chain of backup recovery codes. |
| `/api/verify-backup` | `POST` | Public | Recovery entry verify path using a backup code. |
| `/api/techniques` | `GET` | Public | Fetch algorithmic meta-parameters (pros, cons, equations). |

---

## 🔬 Core OTP Techniques & Complexity Profiles

### 1. TOTP (Time-Based One-Time Password) - RFC 6238
*   **Formula**:
    $$T = \lfloor \frac{\text{Unix Time} - T_0}{X} \rfloor$$
    $$\text{TOTP}(K, T) = \text{Truncate}(\text{HMAC-SHA1}(K, T)) \bmod 10^6$$
*   **Time Complexity**: $O(n)$ where $n$ is the block size of the HMAC core (SHA-1 block is $64\text{ bytes}$). Because block length and key sizes are set constants, it performs in $O(1)$ constant processing cycles.
*   **Space Complexity**: $O(1)$. Computed dynamically; no database space required.
*   **Pros**: Highly secure; standard 30-second token rotation; zero storage overhead.
*   **Cons**: Susceptible to local client clock drift desynchronization.

### 2. HOTP (Counter-Based One-Time Password) - RFC 4226
*   **Formula**:
    $$\text{HOTP}(K, C) = \text{Truncate}(\text{HMAC-SHA1}(K, C)) \bmod 10^6$$
*   **Time Complexity**: $O(1)$ constant execution time (fixed block array).
*   **Space Complexity**: $O(1)$. Requires storing one counter integer in the database per user.
*   **Pros**: No clock time constraints; perfect for offline physical hardware tokens.
*   **Cons**: Counters can desynchronize; requires search look-ahead windows ($O(L)$ verification cost).

### 3. Math-Based OTP (Simple Modulo Arithmetic LCG)
*   **Formula**:
    $$\text{Seed} = \text{MD5}(\text{Secret}) \text{ (first 8 hex bytes converted to int)}$$
    $$\text{OTP} = (\text{Seed} \times \text{LARGE\_PRIME} + \text{Timestamp}) \bmod 10^6$$
*   **Time Complexity**: $O(1)$ constant time (simple hardware multiplications and additions).
*   **Space Complexity**: $O(1)$.
*   **Pros**: Blazing fast execution; simple implementation with no dependencies.
*   **Cons**: Zero cryptographic entropy. Highly vulnerable to algebraic analysis.

### 4. SHA-256 Direct Hash OTP
*   **Formula**:
    $$\text{Message} = \text{Secret} \mathbin{\Vert} \text{TimestampBlock}$$
    $$\text{OTP} = \text{int}(\text{SHA256}(\text{Message})[0:12], 16) \bmod 10^6$$
*   **Time Complexity**: $O(n)$ where $n$ is input length. Practically runs in constant $O(1)$ time as typical inputs fit in one SHA-256 message block.
*   **Space Complexity**: $O(1)$.
*   **Pros**: Hash is structurally one-way.
*   **Cons**: Vulnerable to Length Extension attacks due to simple concatenation instead of outer/inner key padding.

### 5. S/KEY (Lamport Hash Chain OTP) - RFC 1760
*   **Formula**:
    $$\text{Chain Setup}: H^1(x), H^2(x), \dots, H^N(x)$$
    $$\text{Verification}: H(OTP) \overset{?}{=} \text{Stored Hash } H^{i+1}(x)$$
*   **Time Complexity**:
    *   *Setup (Generation)*: $O(N)$ sequential hash iterations where $N$ is the chain length.
    *   *Verification*: $O(1)$ constant time (a single hashing check).
*   **Space Complexity**: $O(N)$ linear memory space (must store precomputed codes in db).
*   **Pros**: Complete **Forward Secrecy**. Compromising token $i$ does not compromise prior codes.
*   **Cons**: Finite chain length. Once exhausted, the user must regenerate seed states.

### 6. Random CSPRNG OTP (NIST SP 800-90A)
*   **Formula**:
    $$\text{OTP} = \text{secrets.randbelow}(10^6)$$
*   **Time Complexity**: $O(1)$ constant execution time (system entropy collection).
*   **Space Complexity**: $O(1)$.
*   **Pros**: True cryptographic randomness. Unpredictable even with known source codes.
*   **Cons**: Requires server-side storage to verify; transmission path (SMS/Email) is vulnerable to interception.

---

## 🏛️ DAA (Design and Analysis of Algorithms) Principles Used

The project demonstrates four primary DAA pillars:

### A. Time Complexity & Big-O Throttling
Through `benchmark.py`, the system tests the difference between $O(1)$ arithmetic generators and iterative hash engines. 

```
                                 AVERAGE RUNTIME COMPARISON
   ┌───────────────────┬───────────────────────────────────┬────────────────────────┐
   │ Technique         │ Time Complexity                   │ Empirical Avg Time (ms)│
   ├───────────────────┼───────────────────────────────────┼────────────────────────┤
   │ Modulo Math       │ O(1) Constant Arithmetic          │ ~ 0.0015 ms            │
   │ Random CSPRNG     │ O(1) OS Entropy Read              │ ~ 0.0035 ms            │
   │ SHA-256 Hash      │ O(N) Input String Hash            │ ~ 0.0050 ms            │
   │ HOTP / TOTP       │ O(N) HMAC Core Block Calculation  │ ~ 0.0120 ms            │
   │ S/KEY Chain       │ O(N) Setup Hashing Operations     │ ~ 0.0450 ms            │
   └───────────────────┴───────────────────────────────────┴────────────────────────┘
```

### B. Space-Time Trade-offs (S/KEY Precomputation)
S/KEY implements a classic Space-Time Trade-off. Instead of recalculating the recursive chain hash $H^N(x)$ during live authentication (highly expensive $O(N)$ CPU operation), the system **precomputes** the chain during registration and stores the list in the database (spending $O(N)$ storage space). This reduces the live login verification complexity to a fast, constant **$O(1)$ time** query.

### C. Randomness & Entropy Analysis
*   **Deterministic Pseudorandomness**: The Modulo Math LCG yields predictable patterns if state space is observed.
*   **Non-Deterministic Entropy**: CSPRNG pulls hardware noise to produce high-entropy codes, making cryptanalysis mathematically infeasible.

### D. One-Way Functions (OWFs) & Replay Prevention
All user passwords, generated OTPs, and backup recovery codes are stored as cryptographic digests (`bcrypt` and `SHA-256`). Replay attacks are prevented by marking entries as `used = 1` in the database immediately upon receipt, enforcing a strict **use-once-only** protocol constraint.

---

## ⚡ Execution & Installation Setup

To run the application locally:

### 1. Central API Backend
Ensure dependencies like `Flask`, `pyotp`, `PyJWT`, `bcrypt`, and `sqlite3` are configured.
```bash
cd backend
pip install -r requirements.txt
python app.py
```
*Port mapping: `http://localhost:5000`*

### 2. Client Frontend Interface
Requires Node.js for bundler compilation:
```bash
cd frontend
npm install
npm run dev
```
*Port mapping: `http://localhost:5173`*

---

### 📝 Academic Project Verification Note
This system demonstrates how different algorithmic selections influence authentication security. High-performance O(1) math is highly vulnerable to cryptanalysis, whereas secure hashing and HMACs shift computing costs slightly to achieve strong resistance against length extension and replay attack threats.
