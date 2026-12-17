// src/components/shared/FloatingSymbols.jsx
import React from 'react';

export function FloatingSymbols() {
  const symbols = [
    { text: '100', top: '12%', left: '6%', size: '24px' },
    { text: '345', top: '18%', left: '84%', size: '22px' },
    { text: 'H · T · O', top: '75%', left: '7%', size: '18px' },
    { text: '1000', top: '80%', left: '84%', size: '24px' },
    { text: '×100', top: '44%', left: '91%', size: '20px' },
    { text: '500', top: '24%', left: '48%', size: '20px' },
    { text: '×10', top: '68%', left: '48%', size: '20px' },
    { text: '🧶', top: '86%', left: '32%', size: '24px' },
    { text: '🤖', top: '36%', left: '4%', size: '24px' },
  ];

  return (
    <div className="floating-bg-container pointer-events-none select-none z-0" aria-hidden="true">
      {symbols.map((s, idx) => (
        <span
          key={idx}
          className="floating-bg-item opacity-15 font-mono select-none"
          style={{
            top: s.top,
            left: s.left,
            fontSize: s.size,
            animationDelay: `${idx * 2}s`,
          }}
        >
          {s.text}
        </span>
      ))}
    </div>
  );
}

export default FloatingSymbols;
