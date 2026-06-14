import { useState, useEffect } from 'react';
import { generateBackupCodes, getBackupCodesStatus } from '../utils/api';

/**
 * BackupCodes — Generate and manage S/KEY hash chain backup codes
 * Codes are masked by default, revealed on hover
 * Each code can only be used once
 */
export default function BackupCodes({ userId }) {
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [statusInfo, setStatusInfo] = useState(null);

  useEffect(() => {
    checkExistingCodes();
  }, [userId]);

  const checkExistingCodes = async () => {
    const res = await getBackupCodesStatus(userId);
    if (res.success && res.data.codes && res.data.codes.length > 0) {
      setStatusInfo(res.data);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    const res = await generateBackupCodes(userId);
    if (res.success) {
      setCodes(res.data.codes);
      setGenerated(true);
    }
    setLoading(false);
  };

  const handleDownload = () => {
    const text = [
      '═══════════════════════════════════════════',
      '  RVCE OTP System — Backup Codes',
      '  Generated: ' + new Date().toLocaleString(),
      '═══════════════════════════════════════════',
      '',
      '  ⚠ Each code can only be used ONCE',
      '  ⚠ Store these codes in a safe place',
      '',
      ...codes.map((c, i) => `  ${i + 1}. ${c.code}`),
      '',
      '═══════════════════════════════════════════',
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rvce-otp-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!generated && !statusInfo) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-6 animate-fade-in">
        <div className="text-5xl">🔐</div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-[#c5cae9] mb-2">Backup Codes</h3>
          <p className="text-[#9fa8da] text-sm mb-2 max-w-md">
            Generate 8 one-time backup codes using the S/KEY Lamport Hash Chain algorithm.
            Use these codes if you lose access to your authenticator app.
          </p>
          <p className="text-xs text-[rgba(255,255,255,0.3)] mb-6">
            Each code is derived from a cryptographic hash chain and can only be used once.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={handleGenerate}
          disabled={loading}
          style={{ width: 'auto', padding: '14px 40px' }}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span>
              Generating...
            </span>
          ) : (
            '🔗 Generate Backup Codes'
          )}
        </button>
      </div>
    );
  }

  if (statusInfo && !generated) {
    return (
      <div className="animate-fade-in">
        <div className="glass-card-static p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#c5cae9]">Existing Backup Codes</h3>
            <span className="badge badge-info">
              {statusInfo.total - statusInfo.used_count} of {statusInfo.total} remaining
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {statusInfo.codes.map((code) => (
              <div
                key={code.index}
                className={`backup-code ${code.used ? 'used' : ''}`}
              >
                {code.used ? '••••-••••' : '****-****'}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center">
          <button
            className="btn-secondary"
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? 'Generating...' : '🔄 Regenerate New Codes'}
          </button>
        </div>
        <p className="text-center text-xs text-[rgba(255,255,255,0.3)] mt-3">
          ⚠ Regenerating will invalidate all existing codes
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Generated Codes */}
      <div className="glass-card-static p-6 mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-semibold text-[#c5cae9]">Your Backup Codes</h3>
          <span className="badge badge-success">Newly Generated</span>
        </div>
        <p className="text-xs text-[rgba(255,255,255,0.4)] mb-5">
          Hover over a code to reveal it. Each code can only be used once.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {codes.map((code) => (
            <div
              key={code.index}
              className={`backup-code ${code.used ? 'used' : ''}`}
              title={code.used ? 'This code has been used' : 'Hover to reveal'}
            >
              <span className="mask">••••-••••</span>
              <span className="revealed">{code.code}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap justify-center gap-3">
        <button className="btn-primary" onClick={handleDownload} style={{ width: 'auto', padding: '12px 30px' }}>
          📥 Download Codes
        </button>
        <button className="btn-secondary" onClick={handleGenerate} disabled={loading}>
          🔄 Regenerate
        </button>
      </div>

      {/* Warning */}
      <div className="mt-6 p-4 rounded-xl bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.2)]">
        <p className="text-sm text-[#f59e0b] font-medium mb-1">⚠ Important</p>
        <ul className="text-xs text-[#9fa8da] space-y-1">
          <li>• Save these codes in a secure location (password manager, printed copy)</li>
          <li>• Each code works only once — it's consumed after use</li>
          <li>• Generating new codes will invalidate all previous codes</li>
          <li>• These codes use the S/KEY Lamport Hash Chain for forward security</li>
        </ul>
      </div>
    </div>
  );
}
