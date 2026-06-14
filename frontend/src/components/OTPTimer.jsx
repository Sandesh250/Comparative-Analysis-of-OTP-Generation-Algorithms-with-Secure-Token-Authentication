import { useState, useEffect } from 'react';
import Counter from './Counter';

/**
 * OTPTimer — Live countdown timer component using the rolling digit Counter
 * Shows a beautiful light-theme capsule with animated rolling digits
 * Flashes red when time is running low
 */
export default function OTPTimer({ seconds, maxSeconds = 30, onExpire }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    setRemaining(seconds);
  }, [seconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onExpire?.();
      return;
    }

    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          onExpire?.();
          return maxSeconds; // Reset for TOTP
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [remaining, maxSeconds, onExpire]);

  const ratio = remaining / maxSeconds;
  
  // Theme styling based on time remaining
  const getTheme = () => {
    if (ratio > 0.5) {
      return {
        bg: '#dcfce7',
        border: '#86efac',
        text: '#15803d',
        glow: 'rgba(21, 128, 61, 0.15)',
      };
    }
    if (ratio > 0.25) {
      return {
        bg: '#fffbeb',
        border: '#fcd34d',
        text: '#b45309',
        glow: 'rgba(180, 83, 9, 0.15)',
      };
    }
    return {
      bg: '#fee2e2',
      border: '#fca5a5',
      text: '#b91c1c',
      glow: 'rgba(185, 28, 28, 0.25)',
      animation: 'pulse-red 1s infinite alternate',
    };
  };

  const theme = getTheme();

  return (
    <div 
      className="timer-container" 
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 18px',
        borderRadius: '16px',
        backgroundColor: theme.bg,
        border: `1.5px solid ${theme.border}`,
        boxShadow: `0 4px 12px ${theme.glow}`,
        transition: 'all 0.5s ease',
        animation: theme.animation || 'none',
        height: '64px',
        minWidth: '78px',
      }}
    >
      <Counter
        value={remaining}
        places={[10, 1]}
        fontSize={22}
        fontWeight={700}
        textColor={theme.text}
        gradientFrom={theme.bg}
        gradientTo="transparent"
        gradientHeight={8}
        gap={4}
        horizontalPadding={2}
        borderRadius={4}
      />

      <style>{`
        @keyframes pulse-red {
          0% {
            box-shadow: 0 4px 12px rgba(185, 28, 28, 0.2);
            border-color: #fca5a5;
            transform: scale(1);
          }
          100% {
            box-shadow: 0 4px 20px rgba(185, 28, 28, 0.5);
            border-color: #ef4444;
            transform: scale(1.04);
          }
        }
      `}</style>
    </div>
  );
}
