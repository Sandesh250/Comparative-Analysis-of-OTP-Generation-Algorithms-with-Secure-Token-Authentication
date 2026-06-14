import { useState, useEffect } from 'react';
import { getAuditLogs } from '../utils/api';
import AnimatedList from './AnimatedList';

/**
 * AuditLog — Authentication attempt history using AnimatedList
 * Light theme, fully inline styled rows.
 */

const TECH_LABELS = {
  totp:   { label: 'TOTP',    color: '#0058be', bg: '#eef5ff' },
  hotp:   { label: 'HOTP',    color: '#4648d4', bg: '#eeeffb' },
  math:   { label: 'Math',    color: '#ba1a1a', bg: '#fff1f1' },
  sha256: { label: 'SHA-256', color: '#00628d', bg: '#e6f4fb' },
  skey:   { label: 'S/KEY',  color: '#b45309', bg: '#fef3c7' },
  random: { label: 'Random',  color: '#4338ca', bg: '#eef2ff' },
};

function formatDate(ts) {
  return new Date(ts * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatTime(ts) {
  return new Date(ts * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/** Build the JSX element for each animated row */
function LogRow({ log, isSelected }) {
  const tech = TECH_LABELS[log.technique] || { label: log.technique, color: '#424754', bg: '#f2f3fd' };
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 90px 90px 110px',
      alignItems: 'center',
      gap: 12,
      fontFamily: "'Inter',sans-serif",
    }}>
      {/* Date + Time */}
      <div>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#191b23', margin: 0 }}>{formatDate(log.created_at)}</p>
        <p style={{ fontSize: 11, color: '#727785', margin: '2px 0 0', fontFamily: "'JetBrains Mono','Courier New',monospace" }}>{formatTime(log.created_at)}</p>
      </div>

      {/* User + IP */}
      <div>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#191b23', margin: 0 }}>User #{log.user_id}</p>
        <p style={{ fontSize: 11, color: '#727785', margin: '2px 0 0', fontFamily: "'JetBrains Mono','Courier New',monospace" }}>{log.ip_address || '—'}</p>
      </div>

      {/* Technique badge */}
      <div>
        <span style={{
          display: 'inline-block',
          padding: '3px 10px', borderRadius: 99,
          fontSize: 11, fontWeight: 700,
          background: tech.bg, color: tech.color,
          border: `1px solid ${tech.color}30`,
        }}>
          {tech.label}
        </span>
      </div>

      {/* Result badge */}
      <div>
        <span style={{
          display: 'inline-block',
          padding: '3px 10px', borderRadius: 99,
          fontSize: 11, fontWeight: 700,
          background: log.success ? '#dcfce7' : '#fee2e2',
          color: log.success ? '#16a34a' : '#dc2626',
          border: `1px solid ${log.success ? '#86efac' : '#fca5a5'}`,
        }}>
          {log.success ? '✓ Success' : '✗ Failed'}
        </span>
      </div>

      {/* Animated indicator */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          background: log.success ? '#16a34a' : '#dc2626',
          boxShadow: `0 0 0 3px ${log.success ? '#dcfce7' : '#fee2e2'}`,
          flexShrink: 0,
        }} />
      </div>
    </div>
  );
}

export default function AuditLog({ userId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const [filter, setFilter] = useState('all'); // all | success | failed

  useEffect(() => { fetchLogs(); }, [userId]);

  const fetchLogs = async () => {
    setLoading(true);
    const res = await getAuditLogs(userId);
    if (res.success) setLogs(res.data.logs || []);
    setLoading(false);
  };

  const filteredLogs = logs.filter(l => {
    if (filter === 'success') return l.success;
    if (filter === 'failed') return !l.success;
    return true;
  });

  const successCount = logs.filter(l => l.success).length;
  const failCount = logs.filter(l => !l.success).length;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: 12, fontFamily: "'Inter',sans-serif" }}>
        <div style={{ width: 28, height: 28, border: '3px solid #e1e2ec', borderTopColor: '#0058be', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
        <span style={{ fontSize: 14, color: '#727785' }}>Loading audit log…</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 0', gap: 12, fontFamily: "'Inter',sans-serif" }}>
        <div style={{ fontSize: 48 }}>📋</div>
        <p style={{ fontSize: 15, color: '#727785', margin: 0, fontWeight: 500 }}>No authentication attempts yet.</p>
        <p style={{ fontSize: 13, color: '#9ba1b0', margin: 0 }}>Logs will appear here after your first OTP verification.</p>
        <button
          style={{ marginTop: 8, padding: '8px 20px', background: '#0058be', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter',sans-serif" }}
          onClick={fetchLogs}
        >
          🔄 Refresh
        </button>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter',sans-serif" }}>

      {/* ── Header row ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ fontFamily: "'Geist','Inter',sans-serif", fontWeight: 700, fontSize: 18, color: '#191b23', margin: '0 0 2px' }}>
            Authentication Log
          </h3>
          <p style={{ fontSize: 12, color: '#727785', margin: 0 }}>
            {logs.length} total attempts · {successCount} success · {failCount} failed
          </p>
        </div>

        {/* Filter + Refresh */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {['all', 'success', 'failed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '5px 14px', borderRadius: 8, border: '1.5px solid',
                fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter',sans-serif",
                background: filter === f ? '#0058be' : '#f9f9ff',
                color: filter === f ? '#fff' : '#424754',
                borderColor: filter === f ? '#0058be' : '#c2c6d6',
                textTransform: 'capitalize',
              }}
            >
              {f === 'all' ? `All (${logs.length})` : f === 'success' ? `✓ Success (${successCount})` : `✗ Failed (${failCount})`}
            </button>
          ))}
          <button
            onClick={fetchLogs}
            style={{ padding: '5px 14px', borderRadius: 8, border: '1.5px solid #c2c6d6', fontSize: 12, fontWeight: 700, background: '#f9f9ff', color: '#424754', cursor: 'pointer', fontFamily: "'Inter',sans-serif" }}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* ── Table header ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 90px 90px 110px',
        gap: 12,
        padding: '10px 18px',
        background: '#f2f3fd',
        borderRadius: '12px 12px 0 0',
        border: '1px solid #e1e2ec',
        borderBottom: 'none',
        marginBottom: 0,
      }}>
        {['Date / Time', 'User / IP', 'Technique', 'Result', ''].map((h, i) => (
          <span key={i} style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#727785' }}>{h}</span>
        ))}
      </div>

      {/* ── AnimatedList ── */}
      <div style={{ border: '1px solid #e1e2ec', borderRadius: '0 0 12px 12px', overflow: 'hidden', background: '#fff' }}>
        <AnimatedList
          items={filteredLogs.map((log, i) => (
            <LogRow key={log.id || i} log={log} isSelected={selectedLog?.id === log.id} />
          ))}
          onItemSelect={(_, idx) => setSelectedLog(filteredLogs[idx])}
          showGradients={true}
          enableArrowNavigation={true}
          displayScrollbar={true}
          initialSelectedIndex={-1}
        />
      </div>

      {/* ── Selected detail panel ── */}
      {selectedLog && (
        <div style={{
          marginTop: 16,
          background: '#f2f3fd',
          border: '1px solid #c2c6d6',
          borderRadius: 14,
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 20 }}>{selectedLog.success ? '✅' : '❌'}</span>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#191b23', margin: 0 }}>
                {selectedLog.success ? 'Successful' : 'Failed'} authentication via {TECH_LABELS[selectedLog.technique]?.label || selectedLog.technique}
              </p>
              <p style={{ fontSize: 12, color: '#727785', margin: '2px 0 0' }}>
                {formatDate(selectedLog.created_at)} at {formatTime(selectedLog.created_at)} · {selectedLog.ip_address}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedLog(null)}
            style={{ background: 'none', border: 'none', color: '#727785', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}
          >×</button>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
