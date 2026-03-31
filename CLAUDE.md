Identità del prodotto
Progetto
Nome prodotto
CRM Luxury NLT (nome commerciale da definire)
Tipologia
Web app PWA — accessibile da browser desktop e mobile
Settore
Broker di noleggio a lungo termine (NLT) di auto
Posizionamento
Brand luxury, consulenza di alto livello, appuntamenti di persona
Utenti del CRM
Consulenti commerciali interni (1–5 utenti nella fase iniziale)

Obiettivo del sistema
Il CRM gestisce l’intero ciclo di vita del cliente — dal primo contatto come lead fino al rinnovo del contratto — con l’AI integrata in ogni fase per supportare il consulente, mai per sostituirlo davanti al cliente.
Il consulente deve poter operare comodamente sia da desktop (ufficio) che da mobile (durante appuntamenti), con un’interfaccia rapida e pulita.

Stack tecnologico
Tecnologie da usare
Frontend
Next.js 14+ con App Router, TypeScript, Tailwind CSS
Database
Supabase (PostgreSQL + Auth + Storage)
AI Layer
Anthropic API — modello claude-sonnet-4-6
WhatsApp
Wassenger API (integrazione fase 2)
Deploy
Vercel (frontend) + Supabase cloud (database)
Stile UI
Minimal, elegante, font sans-serif, palette neutro con accenti scuri

Principi di sviluppo
	•	Mobile-first: ogni schermata deve funzionare perfettamente su iPhone/Android
	•	AI dietro le quinte: l’AI supporta il consulente, non appare mai direttamente al cliente
	•	Semplicità prima di tutto: meglio una funzione che funziona bene di cinque a metà
	•	Italiano come lingua dell’interfaccia utente
	•	TypeScript strict: tipi espliciti su tutti i modelli dati
	•	Componenti riutilizzabili: costruisci componenti UI che possano essere riusati tra moduli

Struttura moduli del CRM
Il CRM è composto da 8 moduli, da costruire in ordine progressivo:
	•	Modulo 1: Anagrafica clienti + autenticazione (questo documento)
	•	Modulo 2: Appuntamenti + brief AI pre-appuntamento
	•	Modulo 3: Offerte e preventivazione con ranking AI
	•	Modulo 4: Pipeline trattative (kanban per stage commerciale)
	•	Modulo 5: Raccolta documenti con checklist e verifica AI
	•	Modulo 6: Contratti NLT e gestione scadenze
	•	Modulo 7: Post vendita, NPS e rinnovi
	•	Modulo 8: Analytics e dashboard KPI

Convenzioni di codice
	•	Nomi file: kebab-case (es. cliente-form.tsx)
	•	Componenti React: PascalCase (es. ClienteCard)
	•	Variabili e funzioni: camelCase (es. getClienti)
	•	Tabelle Supabase: snake_case al plurale (es. clienti, appuntamenti)
	•	Cartella struttura: /app per le pagine, /components per i componenti, /lib per utility e API, /types per i tipi TypeScript
