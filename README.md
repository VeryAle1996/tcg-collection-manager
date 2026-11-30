# TCG Collection Manager

Prima base del gestionale web responsive, pensato per iPad e PC con database condiviso.

## Stack
- React + Vite
- Supabase (Postgres + autenticazione)
- Cloudflare Pages (hosting statico)
- GitHub (codice sorgente)

## Stato
Questa è la **base iniziale (v0.1.0)**: include struttura grafica, navigazione, anteprima dashboard, collegamento client Supabase e schema SQL iniziale. I moduli CRUD, login, import CSV/Excel e aggiornamento Cardmarket saranno implementati nelle fasi successive.

## Configurazione
1. Crea un progetto Supabase gratuito.
2. Apri SQL Editor e incolla `supabase/schema.sql`, quindi eseguilo.
3. Copia `.env.example` in `.env` e inserisci URL e chiave pubblica/anon del progetto.
4. Installa le dipendenze con `npm install`.
5. Avvia con `npm run dev`.

## Distribuzione
Collega il repository GitHub a Cloudflare Pages. Imposta:
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`

## Sicurezza
- Non inserire mai la `service_role` key nel frontend.
- Le tabelle applicano Row Level Security e ogni riga è associata all'utente autenticato.
- Prima di usare dati reali, completare login e testare le policy RLS.

## Migrazione da Excel
Il modello precedente definisce:
- Inventario: ItemID, Gioco, TipoArticolo, Nome, Set/Espansione, Variante, Lingua, Condizione, Quantità, CostoUnitario, Ubicazione, Note.
- Prodotti Cardmarket: Gioco, ID_Gioco_Cardmarket, ID_Prodotto_Cardmarket, Nome, Lingua, Variante, Quantità, Note.
- Prezzi: Trend, Average, Low, Average 1g/7g/30g e Valore Trend.
- Storico prezzi e movimenti di acquisto/vendita.

La migrazione dei dati va eseguita dopo aver verificato il file Excel realmente compilato.
