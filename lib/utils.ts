import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function iniziali(nome: string, cognome: string): string {
  return `${nome.charAt(0)}${cognome.charAt(0)}`.toUpperCase();
}

export function formatData(dateString: string): string {
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(dateString));
}

export function formatDataOra(dateString: string): string {
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export const STATO_PIPELINE_LABEL: Record<string, string> = {
  lead: "Lead",
  contatto: "Contatto",
  trattativa: "Trattativa",
  contratto: "Contratto",
  post_vendita: "Post vendita",
};

export const TIPO_CLIENTE_LABEL: Record<string, string> = {
  privato: "Privato",
  partita_iva: "P.IVA",
  societa: "Società",
};

export const FONTE_LEAD_LABEL: Record<string, string> = {
  passaparola: "Passaparola",
  social: "Social",
  sito: "Sito web",
  altro: "Altro",
};

export const USO_AUTO_LABEL: Record<string, string> = {
  privato: "Uso privato",
  lavoro: "Uso lavoro",
  misto: "Uso misto",
};

export const STATO_PIPELINE_COLORI: Record<string, string> = {
  lead: "bg-blue-100 text-blue-700",
  contatto: "bg-yellow-100 text-yellow-700",
  trattativa: "bg-orange-100 text-orange-700",
  contratto: "bg-green-100 text-green-700",
  post_vendita: "bg-purple-100 text-purple-700",
};

// ============================================================
// Modulo 2 — Appuntamenti
// ============================================================

export const TIPO_APPUNTAMENTO_LABEL: Record<string, string> = {
  prima_consulenza: "Prima consulenza",
  offerta: "Presentazione offerta",
  firma: "Firma contratto",
  rinnovo: "Rinnovo",
  altro: "Altro",
};

export const LUOGO_APPUNTAMENTO_LABEL: Record<string, string> = {
  sede: "In sede",
  domicilio: "A domicilio",
  videochiamata: "Videochiamata",
  altro: "Altro",
};

export const STATO_APPUNTAMENTO_LABEL: Record<string, string> = {
  programmato: "Programmato",
  completato: "Completato",
  annullato: "Annullato",
};

export const BRIEF_STATO_LABEL: Record<string, string> = {
  da_generare: "Da generare",
  in_generazione: "In generazione",
  pronto: "Pronto",
  errore: "Errore",
};

export const BRIEF_STATO_COLORI: Record<string, string> = {
  da_generare: "bg-brand-100 text-brand-500",
  in_generazione: "bg-orange-100 text-orange-600",
  pronto: "bg-green-100 text-green-700",
  errore: "bg-red-100 text-red-600",
};

export function formatOra(dateString: string): string {
  return new Intl.DateTimeFormat("it-IT", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export function formatDataBreve(dateString: string): string {
  return new Intl.DateTimeFormat("it-IT", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(dateString));
}

export function formatDataCompleta(dateString: string): string {
  return new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dateString));
}

export function isOggi(dateString: string): boolean {
  const d = new Date(dateString);
  const oggi = new Date();
  return (
    d.getDate() === oggi.getDate() &&
    d.getMonth() === oggi.getMonth() &&
    d.getFullYear() === oggi.getFullYear()
  );
}

export function inizioGiorno(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function fineGiorno(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function inizioSettimana(date: Date): Date {
  const d = new Date(date);
  const giorno = d.getDay();
  const diff = d.getDate() - giorno + (giorno === 0 ? -6 : 1); // lunedì
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function fineSettimana(date: Date): Date {
  const inizio = inizioSettimana(date);
  const d = new Date(inizio);
  d.setDate(d.getDate() + 6);
  d.setHours(23, 59, 59, 999);
  return d;
}
