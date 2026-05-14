'use client';
import { useEffect, useState } from 'react';

export function CountdownTimer({ endDate, onExpired }: { endDate: string; onExpired?: () => void }) {
  const [text, setText] = useState('');
  const [tone, setTone] = useState('text-foreground/70');
  useEffect(() => {
    const tick = () => {
      const ms = new Date(endDate).getTime() - Date.now();
      if (ms <= 0) { setText('Closed'); onExpired?.(); return; }
      const d = Math.floor(ms / 86400_000);
      const h = Math.floor((ms / 3600_000) % 24);
      const m = Math.floor((ms / 60_000) % 60);
      const s = Math.floor((ms / 1000) % 60);
      setText(`${d}d ${h}h ${m}m ${s}s`);
      setTone(ms < 3600_000 ? 'text-red-400' : ms < 86400_000 ? 'text-yellow-400' : 'text-foreground/70');
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endDate]);
  return <span className={`text-sm font-mono ${tone}`}>{text}</span>;
}
