"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CalendarPlus, X } from "lucide-react";

interface ToastFollowupProps {
  clienteId: string;
  clienteNome: string;
  onDismiss: () => void;
}

export function ToastFollowup({
  clienteId,
  clienteNome,
  onDismiss,
}: ToastFollowupProps) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 8000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div className="fixed bottom-24 left-4 right-4 z-50 animate-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center gap-3 rounded-2xl bg-brand-900 px-4 py-3.5 shadow-xl text-white">
        <CalendarPlus size={18} className="shrink-0 opacity-80" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">Proposta inviata a {clienteNome}</p>
          <p className="text-xs opacity-70">Vuoi programmare un follow-up?</p>
        </div>
        <Link
          href={`/agenda/nuovo?cliente_id=${clienteId}`}
          onClick={onDismiss}
          className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-brand-900 hover:bg-brand-100 transition-colors"
        >
          Prenota
        </Link>
        <button
          onClick={onDismiss}
          className="shrink-0 opacity-60 hover:opacity-100"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
