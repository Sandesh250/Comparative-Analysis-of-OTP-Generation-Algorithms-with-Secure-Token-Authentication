# Comparative Analysis of OTP Generation Algorithms with Secure Token Authentication

An interactive, educational cryptography portal developed for analyzing and benchmarking **six distinct One-Time Password (OTP) generation algorithms** under secure token authentication. Built with a Flask backend, a React frontend, and premium interactive visual components.

---

## 🌟 Cryptographic Engines

The system implements and compares the following 6 OTP generation techniques:

1.  **TOTP (Time-Based One-Time Password - RFC 6238)**: Standard time-synchronized OTP using a shared secret and current time steps.
2.  **HOTP (HMAC-Based One-Time Password - RFC 4226)**: Counter-based event-driven OTP using cryptographic HMAC-SHA1.
3.  **Modulo Math OTP**: An arithmetic sequence generator `(Seed × Multiplier + Offset) % 10^6` for educational baseline comparison (low entropy).
4.  **SHA-256 Direct Hash**: Iterative SHA-256 hash chains generating sequential tokens.
5.  **S/KEY (Lamport Hash Chain - Classic Bellcore)**: Reverse hash iterations ensuring forward secrecy.
6.  **Random CSPRNG (Cryptographically Secure Pseudo-Random Number Generator)**: OS-level entropy tokens stored server-side for SMS-like OTP verification.

---

## 🚀 Key Features

*   **Interactive Visualizations**: Integrated React Bits components like `<LetterGlitch />`, `<TargetCursor />`, `<DotGrid />`, `<BorderGlow />`, and `<GooeyNav />` for a premium glassmorphic, mouse-reactive user experience.
*   **Dual-Step Verification (2FA)**: Login flow parses username/password credentials before requiring a 6-digit cryptographic token sent to a registered phone number.
*   **Live SMS Simulation**: Generates simulated SMS message dispatches in the server terminal logs and visually displays confirmation banners on the client.
*   **Live Benchmarking Analysis**: Runs computational benchmarks (e.g. 1000 iterations) directly in backend threads measuring execution times, memory overheads, and security bit-entropies, plotted in responsive frontend charts.
*   **Audit Logging**: Forensic trace logging of every generation step from initial seeds to final token verification.
*   **Hierarchical Backup Codes**: Deterministic backup key recovery codes using hash iteration chains.

---

## 🛠️ Technology Stack

### Backend
*   **Python / Flask**: Central API server.
*   **SQLite**: Relational database storage.
*   **CORS**: Secure cross-origin resource requests.
*   **pyotp / PyJWT**: Cryptographic seed provisioning and JWT authentication.

### Frontend
*   **React (Vite)**: Fast build tool and frontend client.
*   **GSAP**: High-performance mouse-reactive animations and custom snapping target cursor interactions.
*   **Lenis**: Smooth scrolling control.

---

## ⚙️ Installation & Setup

### Prerequisites
*   Node.js (v18+)
*   Python (v3.9+)

### 1. Backend Setup
Navigate to the `backend` folder, install requirements, and run the server:
```bash
cd backend
pip install -r requirements.txt
python app.py
```
*The backend runs on `http://localhost:5000`.*

### 2. Frontend Setup
Navigate to the `frontend` folder, install node modules, and run the Vite development server:
```bash
cd frontend
npm install
npm run dev
```
*The frontend runs on `http://localhost:5173`.*

---

## 🔒 Security Notice
This portal is developed for cryptographic educational demonstration. In production environments, ensure shared secrets are stored encrypted, rate-limiting locks are persistent, and real SMS gateways (such as Twilio) are connected.
