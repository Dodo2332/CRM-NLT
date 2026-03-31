"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SezioneProps {
  titolo: string;
  children: React.ReactNode;
  defaultAperta?: boolean;
}

export function SezioneAccordion({
  titolo,
  children,
  defaultAperta = false,
}: SezioneProps) {
  const [aperta, setAperta] = useState(defaultAperta);

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <button
        onClick={() => setAperta(!aperta)}
        className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-brand-50 active:bg-brand-100"
      >
        <span className="font-medium text-brand-900">{titolo}</span>
        <ChevronDown
          size={18}
          className={cn(
            "text-brand-400 transition-transform duration-200",
            aperta && "rotate-180"
          )}
        />
      </button>
      {aperta && (
        <div className="border-t border-brand-100 px-5 py-4">{children}</div>
      )}
    </div>
  );
}
