import { useState, useEffect } from 'react';
import AnimatedList from './AnimatedList';
import './BenchmarkChart.css';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const TECH_LABELS = {
  totp:   { label: 'TOTP',    color: '#0058be', bg: '#eef5ff' },
  hotp:   { label: 'HOTP',    color: '#4648d4', bg: '#eeeffb' },
  math:   { label: 'Math OTP', color: '#ba1a1a', bg: '#fff1f1' },
  sha256: { label: 'SHA-256', color: '#00628d', bg: '#e6f4fb' },
  skey:   { label: 'S/KEY',  color: '#b45309', bg: '#fef3c7' },
  random: { label: 'Random',  color: '#4338ca', bg: '#eef2ff' },
};

const techniqueColors = {
  totp: '#0058be',
  hotp: '#4648d4',
  math: '#ba1a1a',
  sha256: '#00628d',
  skey: '#b45309',
  random: '#4338ca',
};

const TECH_DETAILS = {
  totp: {
    desc: 'Time-Based One-Time Password. Uses HMAC with a moving factor based on the current Unix time. Highly secure, resistant to replay attacks, but sensitive to clock drift between server and client.',
    advantage: 'No state storage needed on server; industry standard.',
  },
  hotp: {
    desc: 'HMAC-Based One-Time Password. Uses an incrementing counter as the moving factor. Secure, but requires synchronizing counter state between client and server; susceptible to out-of-sync issues if clicked repeatedly without verifying.',
    advantage: 'Event-driven, does not depend on time.',
  },
  math: {
    desc: 'Mathematical Pattern-based OTP. Generates verification codes using deterministic equations (e.g. polynomials). Very fast computations, but significantly weaker security as the algorithm steps can be reverse-engineered if multiple tokens are captured.',
    advantage: 'Ultra-low overhead; works without cryptographic keys.',
  },
  sha256: {
    desc: 'SHA-256 Hash Chain OTP. Pre-computes a chain of hashes and releases them in reverse order. Very high verification speed, cryptographically strong, but requires client/server to store chain state or pre-calculate large chains.',
    advantage: 'Extremely fast verification on server.',
  },
  skey: {
    desc: 'S/KEY (One-Time Password System). Similar to hash chains, utilizes sequential hash functions. Resistant to eavesdropping, but has a finite lifespan (number of logins is limited by chain length) and higher initial generation cost.',
    advantage: 'Provides strong protection against replay attacks.',
  },
  random: {
    desc: 'Cryptographically Secure Random OTP. Generates a random number on demand and stores it in server session/database. Simple and highly secure, but requires database storage and cleanup routines for expired codes.',
    advantage: 'Guarantees absolute randomness; simple verification flow.',
  },
};

// Sub-component for rendering row inside items list
function BenchmarkRow({ r, rank }) {
  const tech = TECH_LABELS[r.technique] || { label: r.technique, color: '#424754', bg: '#f2f3fd' };
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '70px 1.5fr 1fr 1fr 1fr 1.1fr 1.8fr',
      alignItems: 'center',
      gap: 12,
      fontFamily: "'Inter', sans-serif",
      width: '100%',
    }}>
      {/* Rank badge */}
      <div>
        <span style={{
          display: 'inline-block',
          padding: '3px 10px',
          borderRadius: 99,
          fontSize: 11,
          fontWeight: 700,
          background: rank === 1 ? '#dcfce7' : rank === 2 ? '#fffbeb' : '#f3f4f6',
          color: rank === 1 ? '#16a34a' : rank === 2 ? '#b45309' : '#4b5563',
          border: `1px solid ${rank === 1 ? '#86efac' : rank === 2 ? '#fcd34d' : '#e5e7eb'}`,
        }}>
          #{rank}
        </span>
      </div>

      {/* Technique Name */}
      <div>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#191b23' }}>
          {tech.label}
        </span>
      </div>

      {/* Avg Time */}
      <div>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#0058be', fontFamily: "'JetBrains Mono', monospace" }}>
          {r.avg_time_ms.toFixed(3)} ms
        </span>
      </div>

      {/* Min Time */}
      <div>
        <span style={{ fontSize: 12, color: '#424754', fontFamily: "'JetBrains Mono', monospace" }}>
          {r.min_time_ms.toFixed(3)} ms
        </span>
      </div>

      {/* Max Time */}
      <div>
        <span style={{ fontSize: 12, color: '#424754', fontFamily: "'JetBrains Mono', monospace" }}>
          {r.max_time_ms.toFixed(3)} ms
        </span>
      </div>

      {/* Complexity */}
      <div>
        <span style={{
          display: 'inline-block',
          padding: '2px 8px',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 600,
          background: '#f2f3fd',
          color: '#4648d4',
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          {r.complexity}
        </span>
      </div>

      {/* Security Score */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          flex: 1,
          height: 6,
          background: '#e1e2ec',
          borderRadius: 99,
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${r.security_score * 10}%`,
            background: r.security_score >= 8 ? '#16a34a' : r.security_score >= 5 ? '#f59e0b' : '#dc2626',
            borderRadius: 99,
          }} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#424754', width: 32 }}>
          {r.security_score}/10
        </span>
      </div>
    </div>
  );
}

export default function BenchmarkChart({ 
  results, 
  loading, 
  onRunBenchmark, 
  complexityResults, 
  complexityLoading 
}) {
  const [activeBar, setActiveBar] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    if (results && results.length > 0) {
      setIsAnimated(false);
      const timer = setTimeout(() => setIsAnimated(true), 100);
      return () => clearTimeout(timer);
    }
  }, [results]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: 12, fontFamily: "'Inter',sans-serif" }}>
        <div style={{ width: 36, height: 36, border: '3px solid #e1e2ec', borderTopColor: '#0058be', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
        <p style={{ fontSize: 14, color: '#191b23', fontWeight: 600, margin: 0 }}>Running benchmark...</p>
        <p style={{ fontSize: 12, color: '#727785', margin: 0 }}>(1000 iterations × 6 techniques)</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 24px',
        textAlign: 'center',
        fontFamily: "'Inter', sans-serif",
      }}>
        <div style={{ fontSize: 54, marginBottom: 20, animation: 'bounce 2s infinite' }}>⚡</div>
        <h3 style={{
          fontSize: '20px',
          fontWeight: 700,
          color: '#191b23',
          marginBottom: '10px',
          fontFamily: "'Geist', 'Inter', sans-serif"
        }}>
          Performance Benchmark
        </h3>
        <p style={{
          fontSize: '14px',
          color: '#727785',
          maxWidth: '440px',
          lineHeight: '1.6',
          margin: '0 auto 28px',
          width: '100%',
        }}>
          Run each OTP technique 1000 times to compare generation speeds.
          This empirically demonstrates time complexity differences between cryptographic algorithms.
        </p>
        <button
          className="btn-primary"
          onClick={onRunBenchmark}
          style={{
            width: 'auto',
            padding: '14px 40px',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0, 88, 190, 0.25)',
          }}
        >
          🚀 Run Benchmark (6000 iterations)
        </button>
        
        <style>{`
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
        `}</style>
      </div>
    );
  }

  const maxAvgTime = (Math.max(...results.map((r) => r.avg_time_ms)) || 0.001) * 1.15;
  const yTicks = [4, 3, 2, 1, 0].map((i) => (maxAvgTime * i) / 4);

  return (
    <div className="animate-fade-in" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* 3D Bar Chart */}
      <div className="chart-container-3d">
        <h3 className="chart-title-3d">Average OTP Generation Time (1000 iterations)</h3>
        <span className="chart-subtitle-3d">Hover over the 3D bars to inspect details</span>

        {/* Y-Axis */}
        <div className="chart-yaxis-3d">
          {yTicks.map((tick, i) => (
            <span key={i} className="chart-yaxis-tick">{tick.toFixed(3)} ms</span>
          ))}
        </div>

        {/* Grid Lines */}
        <div className="chart-grid-lines-3d">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="chart-grid-line" />
          ))}
        </div>

        {/* 3D Scene containing bars */}
        <div className="chart-scene-3d">
          {results.map((r, index) => {
            const color = techniqueColors[r.technique] || '#3B82F6';
            const baseHeight = (r.avg_time_ms / maxAvgTime) * 170; // Max height inside container
            const height = isAnimated ? Math.max(baseHeight, 12) : 0;
            const isHovered = activeBar === index;

            return (
              <div
                key={r.technique}
                className="bar-3d-wrapper"
                onMouseEnter={() => setActiveBar(index)}
                onMouseLeave={() => setActiveBar(null)}
              >
                {/* 3D Tooltip */}
                {isHovered && (
                  <div style={{
                    position: 'absolute',
                    bottom: `${baseHeight + 50}px`,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(255, 255, 255, 0.98)',
                    border: `1.5px solid ${color}40`,
                    borderRadius: '12px',
                    padding: '10px 14px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
                    zIndex: 50,
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap',
                    backdropFilter: 'blur(8px)',
                    animation: 'fadeIn 0.2s ease-out',
                  }}>
                    <div style={{ fontWeight: 700, color: '#191b23', fontSize: '13px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: color }} />
                      {TECH_LABELS[r.technique]?.label || r.technique}
                    </div>
                    <div style={{ fontSize: '11px', color: '#424754', lineHeight: '1.5' }}>
                      <div>Avg Time: <strong style={{ color: '#0058be' }}>{r.avg_time_ms.toFixed(3)} ms</strong></div>
                      <div>Min / Max: <strong>{r.min_time_ms.toFixed(3)} / {r.max_time_ms.toFixed(3)} ms</strong></div>
                      <div>Complexity: <strong style={{ color: '#4648d4' }}>{r.complexity}</strong></div>
                      <div>Security: <strong style={{ color: '#ba1a1a' }}>{r.security_score}/10</strong></div>
                    </div>
                    <div style={{
                      position: 'absolute',
                      bottom: '-6px',
                      left: '50%',
                      transform: 'translateX(-50%) rotate(45deg)',
                      width: '10px',
                      height: '10px',
                      background: '#fff',
                      borderRight: `1.5px solid ${color}40`,
                      borderBottom: `1.5px solid ${color}40`,
                    }} />
                  </div>
                )}

                {/* 3D viewport for rendering cube */}
                <div className="bar-3d-viewport">
                  <div
                    className="bar-3d-box"
                    style={{
                      height: `${height}px`,
                    }}
                  >
                    {/* Front Face */}
                    <div
                      className="bar-3d-face bar-3d-face-front"
                      style={{
                        background: `linear-gradient(to top, ${color}dd, ${color})`,
                        borderRadius: '2px 2px 0 0',
                      }}
                    />
                    {/* Right Face */}
                    <div
                      className="bar-3d-face bar-3d-face-right"
                      style={{
                        background: `linear-gradient(rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.25)), linear-gradient(to top, ${color}dd, ${color})`,
                        borderRadius: '2px 2px 0 0',
                      }}
                    />
                    {/* Top Face */}
                    <div
                      className="bar-3d-face bar-3d-face-top"
                      style={{
                        background: `linear-gradient(rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.25)), ${color}`,
                        borderRadius: '2px',
                      }}
                    />
                  </div>
                </div>

                {/* Labels */}
                <span className="bar-3d-label">{TECH_LABELS[r.technique]?.label || r.technique}</span>
                <span className="bar-3d-value">{r.avg_time_ms.toFixed(3)} ms</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Results Section with AnimatedList */}
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700, fontSize: 16, color: '#191b23', margin: '0 0 4px' }}>
          Performance Ranking Table
        </h3>
        <p style={{ fontSize: 12, color: '#727785', margin: 0 }}>
          Sorted by average generation speed. Select a technique to view detailed trade-offs.
        </p>
      </div>

      {/* AnimatedList Table Headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '70px 1.5fr 1fr 1fr 1fr 1.1fr 1.8fr',
        gap: 12,
        padding: '12px 18px',
        background: '#f2f3fd',
        borderRadius: '12px 12px 0 0',
        border: '1px solid #e1e2ec',
        borderBottom: 'none',
        marginBottom: 0,
      }}>
        {['Rank', 'Technique', 'Avg Time', 'Min Time', 'Max Time', 'Complexity', 'Security Score'].map((h, i) => (
          <span key={i} style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#727785' }}>{h}</span>
        ))}
      </div>

      {/* AnimatedList container */}
      <div style={{ border: '1px solid #e1e2ec', borderRadius: '0 0 12px 12px', overflow: 'hidden', background: '#fff' }}>
        <AnimatedList
          items={results.map((r, i) => (
            <BenchmarkRow
              key={r.technique}
              r={r}
              rank={i + 1}
            />
          ))}
          onItemSelect={(_, idx) => setSelectedResult(results[idx])}
          showGradients={false}
          enableArrowNavigation={true}
          displayScrollbar={true}
          initialSelectedIndex={-1}
        />
      </div>

      {/* Selected trade-offs panel */}
      {selectedResult && (
        <div style={{
          marginTop: 16,
          background: '#f2f3fd',
          border: '1px solid #c2c6d6',
          borderRadius: 14,
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          animation: 'fadeIn 0.3s ease-out',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 20 }}>📊</span>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: '#191b23', margin: 0 }}>
                {TECH_LABELS[selectedResult.technique]?.label || selectedResult.technique} Analysis & Trade-offs
              </h4>
            </div>
            <button
              onClick={() => setSelectedResult(null)}
              style={{ background: 'none', border: 'none', color: '#727785', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}
            >×</button>
          </div>
          <p style={{ fontSize: 13, color: '#424754', margin: 0, lineHeight: 1.5 }}>
            {TECH_DETAILS[selectedResult.technique]?.desc}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 4, borderTop: '1px dashed #c2c6d6', paddingTop: 8 }}>
            <div style={{ fontSize: 11, color: '#424754' }}>
              Primary Advantage: <strong style={{ color: '#0058be' }}>{TECH_DETAILS[selectedResult.technique]?.advantage}</strong>
            </div>
            <div style={{ fontSize: 11, color: '#424754' }}>
              Complexity: <strong style={{ color: '#4648d4' }}>{selectedResult.complexity}</strong>
            </div>
            <div style={{ fontSize: 11, color: '#424754' }}>
              Security Rating: <strong style={{ color: '#ba1a1a' }}>{selectedResult.security_score}/10</strong>
            </div>
          </div>
        </div>
      )}

      {/* Complexity Line Chart Card */}
      {complexityResults && (
        <div style={{
          background: '#fff',
          border: '1px solid #e1e2ec',
          borderRadius: 18,
          padding: '24px 28px',
          marginTop: 28,
          boxShadow: '0 4px 20px rgba(0,0,0,.03)'
        }}>
          <h3 style={{ fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700, fontSize: 16, color: '#191b23', margin: '0 0 4px' }}>
            Live Algorithmic Complexity Graph (Empirical O(n) vs O(1))
          </h3>
          <p style={{ fontSize: 12, color: '#727785', margin: '0 0 20px' }}>
            Measured runtime performance for keys of size 8 to 128 bytes. Notice how TOTP, HOTP, and SHA-256 curve upwards, showing linear O(n) complexity relative to the input key block size, while Math and Random remain flat O(1).
          </p>
          <div style={{ height: 350, position: 'relative' }}>
            {complexityLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: 10 }}>
                <div style={{ width: 28, height: 28, border: '3px solid #e1e2ec', borderTopColor: '#0058be', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
                <span style={{ fontSize: 12, color: '#64748b' }}>Running complexity benchmark...</span>
              </div>
            ) : (
              <Line 
                data={{
                  labels: ['8 bytes', '16 bytes', '32 bytes', '64 bytes', '128 bytes'],
                  datasets: Object.keys(complexityResults).map(tech => {
                    const techInfo = TECH_LABELS[tech] || { label: tech };
                    const dataPoints = complexityResults[tech].map(pt => pt.time_ms);
                    
                    return {
                      label: techInfo.label,
                      data: dataPoints,
                      borderColor: techniqueColors[tech] || '#3B82F6',
                      backgroundColor: (techniqueColors[tech] || '#3B82F6') + '10',
                      borderWidth: 3,
                      pointRadius: 4,
                      pointHoverRadius: 6,
                      tension: 0.2,
                    };
                  })
                }} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                      labels: {
                        font: { family: "'Inter', sans-serif", size: 12, weight: 600 },
                        color: '#191b23',
                      }
                    },
                    tooltip: {
                      mode: 'index',
                      intersect: false,
                      backgroundColor: 'rgba(255, 255, 255, 0.98)',
                      titleColor: '#191b23',
                      bodyColor: '#424754',
                      borderColor: '#e1e2ec',
                      borderWidth: 1,
                      padding: 12,
                      usePointStyle: true,
                    }
                  },
                  scales: {
                    x: {
                      grid: { color: '#f1f5f9' },
                      ticks: { font: { family: "'Inter', sans-serif", size: 11 }, color: '#64748b' },
                      title: { display: true, text: 'Input Secret Key Length (Bytes)', font: { family: "'Inter', sans-serif", size: 12, weight: 700 }, color: '#475569' }
                    },
                    y: {
                      grid: { color: '#f1f5f9' },
                      ticks: { font: { family: "'Inter', sans-serif", size: 11 }, color: '#64748b' },
                      title: { display: true, text: 'Measured Time (Milliseconds)', font: { family: "'Inter', sans-serif", size: 12, weight: 700 }, color: '#475569' }
                    }
                  }
                }} 
              />
            )}
          </div>
        </div>
      )}

      {/* Re-run button */}
      <div className="flex justify-center mt-6">
        <button
          className="btn-secondary"
          onClick={onRunBenchmark}
          style={{ padding: '10px 24px', fontWeight: 600 }}
        >
          🔄 Re-run Benchmark
        </button>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
