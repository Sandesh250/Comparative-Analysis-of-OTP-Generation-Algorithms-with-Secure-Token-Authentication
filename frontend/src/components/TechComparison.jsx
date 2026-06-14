import { useState, useEffect } from 'react';
import { getTechniques } from '../utils/api';
import ScrollStack, { ScrollStackItem } from './ScrollStack';

/**
 * TechComparison — Algorithm comparison using React Bits ScrollStack
 * Big, rich cards with stacking scroll effect.
 */

const CARD_ACCENTS = {
  totp:   { color: '#0058be', bg: '#eef5ff', badge: 'RFC 6238 · Standard' },
  hotp:   { color: '#4648d4', bg: '#eeeffb', badge: 'RFC 4226 · Counter' },
  math:   { color: '#ba1a1a', bg: '#fff1f1', badge: 'Legacy · Educational' },
  sha256: { color: '#00628d', bg: '#e6f4fb', badge: 'High Security' },
  skey:   { color: '#b45309', bg: '#fef3c7', badge: 'Classic Bellcore' },
  random: { color: '#4338ca', bg: '#eef2ff', badge: 'Entropy-Based' },
};

const ORDER = ['totp', 'hotp', 'math', 'sha256', 'skey', 'random'];

function ScoreBar({ label, value, color }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#727785' }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>{value}/10</span>
      </div>
      <div style={{ height: 8, background: '#e1e2ec', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ height: '100%', background: color, borderRadius: 99, width: `${value * 10}%`, transition: 'width 1s ease' }} />
      </div>
    </div>
  );
}

function getScoreColor(score) {
  if (score >= 8) return '#16a34a';
  if (score >= 5) return '#f59e0b';
  return '#ba1a1a';
}

export default function TechComparison() {
  const [techniques, setTechniques] = useState(null);
  const [expandedCode, setExpandedCode] = useState({});

  useEffect(() => { fetchTechniques(); }, []);

  const fetchTechniques = async () => {
    const res = await getTechniques();
    if (res.success) setTechniques(res.data.techniques);
  };

  if (!techniques) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
        <div style={{ width: 36, height: 36, border: '3px solid #e1e2ec', borderTopColor: '#0058be', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', fontFamily: "'Inter',sans-serif" }}>
      {/* Header */}
      <div style={{ marginBottom: 8, padding: '4px 0 16px' }}>
        <h2 style={{ fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700, fontSize: 22, color: '#191b23', margin: '0 0 4px' }}>
          Algorithm Comparison
        </h2>
        <p style={{ fontSize: 13, color: '#727785', margin: 0 }}>
          Scroll through all 6 OTP techniques — stacking card effect
        </p>
      </div>

      {/* ScrollStack container — needs explicit height for inner scroll */}
      <div style={{ height: '75vh', width: '100%', borderRadius: 16, overflow: 'hidden', border: '1px solid #e1e2ec' }}>
        <ScrollStack
          itemDistance={60}
          itemScale={0.04}
          itemStackDistance={24}
          stackPosition="18%"
          scaleEndPosition="8%"
          baseScale={0.88}
        >
          {ORDER.map(key => {
            const tech = techniques[key];
            if (!tech) return null;
            const accent = CARD_ACCENTS[key];

            return (
              <ScrollStackItem key={key}>
                {/* Big card layout */}
                <div style={{
                  width: '100%',
                  minHeight: 440,
                  background: '#fff',
                  borderLeft: `8px solid ${accent.color}`,
                  display: 'flex',
                  flexDirection: 'row',
                  overflow: 'hidden',
                  fontFamily: "'Inter',sans-serif",
                }}>
                  {/* LEFT — 38% */}
                  <div style={{
                    width: '38%',
                    flexShrink: 0,
                    padding: '36px 32px',
                    background: accent.bg,
                    borderRight: '1px solid #e1e2ec',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}>
                    <div>
                      <span style={{
                        display: 'inline-block',
                        fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
                        textTransform: 'uppercase', padding: '4px 12px',
                        borderRadius: 99, marginBottom: 16,
                        background: accent.color + '1a', color: accent.color,
                      }}>{accent.badge}</span>

                      <h3 style={{
                        fontFamily: "'Geist','Inter',sans-serif",
                        fontWeight: 700, fontSize: 40, lineHeight: 1.1,
                        color: '#191b23', margin: '0 0 10px',
                      }}>{tech.name}</h3>

                      <p style={{ fontSize: 14, color: '#424754', margin: '0 0 20px', lineHeight: 1.6 }}>
                        {tech.rfc}
                      </p>

                      {/* Algorithm formula */}
                      <div style={{
                        background: accent.color + '12',
                        border: `1.5px solid ${accent.color}30`,
                        borderRadius: 12, padding: '14px 16px', marginBottom: 20,
                      }}>
                        <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: accent.color, marginBottom: 6 }}>Algorithm</p>
                        <code style={{ fontFamily: "'JetBrains Mono','Courier New',monospace", fontSize: 12, color: accent.color, wordBreak: 'break-all', lineHeight: 1.5 }}>
                          {tech.algorithm}
                        </code>
                      </div>
                    </div>

                    {/* Tags */}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ background: '#fef3c7', color: '#92400e', padding: '5px 14px', borderRadius: 99, fontSize: 12, fontWeight: 700, border: '1px solid #fde68a' }}>
                        {tech.complexity || 'O(n)'}
                      </span>
                      <span style={{ background: accent.color + '1a', color: accent.color, padding: '5px 14px', borderRadius: 99, fontSize: 12, fontWeight: 700, border: `1px solid ${accent.color}30` }}>
                        {tech.expiry}
                      </span>
                    </div>
                  </div>

                  {/* RIGHT — 62% */}
                  <div style={{ flex: 1, padding: '36px 36px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflowY: 'auto' }}>
                    {/* Score bars */}
                    <div>
                      <ScoreBar label="Security Score" value={tech.security_score} color={getScoreColor(tech.security_score)} />
                      <ScoreBar label="Speed Score" value={tech.speed_score} color={accent.color} />
                    </div>

                    {/* Pros & Cons */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 20 }}>
                      <div>
                        <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#16a34a', marginBottom: 10 }}>✓ Pros</p>
                        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
                          {tech.pros?.map((pro, i) => (
                            <li key={i} style={{ fontSize: 13, color: '#191b23', display: 'flex', gap: 8, alignItems: 'flex-start', lineHeight: 1.5 }}>
                              <span style={{ color: '#16a34a', flexShrink: 0, marginTop: 1 }}>✓</span> {pro}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#ba1a1a', marginBottom: 10 }}>✕ Cons</p>
                        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
                          {tech.cons?.map((con, i) => (
                            <li key={i} style={{ fontSize: 13, color: '#191b23', display: 'flex', gap: 8, alignItems: 'flex-start', lineHeight: 1.5 }}>
                              <span style={{ color: '#ba1a1a', flexShrink: 0, marginTop: 1 }}>✕</span> {con}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Real World */}
                    <div style={{ marginBottom: 16 }}>
                      <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#727785', marginBottom: 6 }}>Real-World Usage</p>
                      <p style={{ fontSize: 13, color: '#191b23', background: '#f9f9ff', border: '1px solid #e1e2ec', borderRadius: 10, padding: '10px 14px', margin: 0, lineHeight: 1.6 }}>
                        {tech.real_world}
                      </p>
                    </div>

                    {/* Code snippet toggle */}
                    <div>
                      <button
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          fontSize: 13, fontWeight: 700, color: accent.color,
                          display: 'flex', alignItems: 'center', gap: 6,
                          fontFamily: "'Inter',sans-serif", padding: 0,
                        }}
                        onClick={() => setExpandedCode(prev => ({ ...prev, [key]: !prev[key] }))}
                      >
                        <span style={{ display: 'inline-block', transition: 'transform .2s', transform: expandedCode[key] ? 'rotate(90deg)' : 'rotate(0deg)' }}>▶</span>
                        {expandedCode[key] ? 'Hide Implementation' : 'View Implementation Code'}
                      </button>
                      {expandedCode[key] && (
                        <div style={{ marginTop: 10, background: '#1e293b', borderRadius: 12, padding: '14px 16px', overflowX: 'auto' }}>
                          <pre style={{ fontFamily: "'JetBrains Mono','Courier New',monospace", fontSize: 12, color: '#e2e8f0', margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                            {tech.code_snippet}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </ScrollStackItem>
            );
          })}
        </ScrollStack>
      </div>
    </div>
  );
}
