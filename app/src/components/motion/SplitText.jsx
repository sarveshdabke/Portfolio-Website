import React from 'react';

/**
 * SplitText component to split string into words/chars for reveals
 */
export default function SplitText({ text = '', type = 'words', className = '', charClassName = '' }) {
  if (type === 'chars') {
    return (
      <span className={`inline-block overflow-hidden ${className}`}>
        {text.split('').map((char, i) => (
          <span key={i} className={`inline-block ${charClassName}`}>
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </span>
    );
  }

  const words = text.split(' ');
  return (
    <span className={`inline-block ${className}`}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.25em]">
          <span className={`inline-block ${charClassName}`}>{word}</span>
        </span>
      ))}
    </span>
  );
}
