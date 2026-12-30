import React from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toasts } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <Sparkles size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
