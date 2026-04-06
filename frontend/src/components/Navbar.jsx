import React, { useState, useEffect } from 'react';

export default function Navbar({ title }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      let target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0, 0);
      
      if (now.getTime() > target.getTime()) {
        target.setDate(target.getDate() + 1);
      }
      
      const diff = target.getTime() - now.getTime();
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);
      
      return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <header style={{
      height: 'var(--navbar-height)',
      borderBottom: '2px solid var(--border)',
      background: 'var(--surface)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 28px'
    }}>
      <h1 style={{ fontSize: '18px', fontWeight: 700 }}>{title}</h1>
      
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '14px',
          background: 'var(--surface-2)',
          border: '2px solid var(--border)',
          padding: '6px 14px',
          borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow)'
        }}>
          {timeLeft}
        </div>
      </div>
    </header>
  );
}
