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
