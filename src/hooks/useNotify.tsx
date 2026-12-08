import React, { createContext, useCallback, useContext, useState } from 'react';

export interface Notice { id: number; kind: 'ok' | 'err'; text: string; }
interface NotifyCtx {
  items: Notice[];
  pushNotice: (kind: 'ok' | 'err', text: string) => void;
  removeNotice: (id: number) => void;
}

const NotifyContext = createContext<NotifyCtx | null>(null);

export function NotifyProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Notice[]>([]);
  const removeNotice = useCallback((id: number) => setItems((p) => p.filter((n) => n.id !== id)), []);
  const pushNotice = useCallback((kind: 'ok' | 'err', text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setItems((p) => [...p, { id, kind, text }]);
    setTimeout(() => setItems((p) => p.filter((n) => n.id !== id)), 4000);
  }, []);

  return (
    <NotifyContext.Provider value={{ items, pushNotice, removeNotice }}>
      {children}
      <div className="toast-container" role="region" aria-label="Сповіщення">
        {items.map((n) => (
          <div key={n.id} className={`toast toast-${n.kind}`}>
            <span>{n.text}</span>
            <button type="button" onClick={() => removeNotice(n.id)} aria-label="Закрити">×</button>
          </div>
        ))}
      </div>
    </NotifyContext.Provider>
  );
}

export function useNotify() {
  const ctx = useContext(NotifyContext);
  if (!ctx) throw new Error('useNotify must be used inside NotifyProvider');
  return ctx;
}
