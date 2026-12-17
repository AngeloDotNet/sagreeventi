# Sicurezza: segreti e principi minimi (base)

> Versione 3.4 — ultima revisione: 2026-12-02.
> Richiede `core.md`. Sono le regole minime per ogni progetto. Il resto è in `security-avanzata.md` (standard e strutturato: OWASP Top 10, progettazione sicura, crittografia, supply chain) e in `security-strutturato.md` (solo strutturato: mappa e livelli ASVS, threat model, log di sicurezza e allerta); le regole backend in `security-backend.md` e quelle frontend in `frontend-sicurezza-test.md` §9.

## Dati e Segreti
▲ Verificato dal plugin `kit`: hook `guard-secrets` (valori reali in `appsettings*.json`, password in chiaro in compose e Dockerfile, chiavi PEM, token JWT e token di servizi noti come GitHub, Slack, Stripe e npm bloccati, anche se scritti su file da un comando).
- **Nessun segreto nel repository:** User Secrets in sviluppo; in produzione variabili d'ambiente valorizzate da `.env` fuori dal repository.
- **Le password non sono mai in chiaro**, né nei log, né nel repository.
- **Segreto compromesso o finito per errore nel repository:** si considera bruciato e va sostituito, non solo rimosso.
- **Log:** nessun dato personale né segreto nei log.
- **Dati di test:** mai dati reali di produzione; usa dati sintetici o anonimizzati.

## Regola operativa
- **Rischio** (es. disabilitare CORS o la validazione): Claude lo segnala prima di procedere.
- **Security review** (`/security-review`) prima della consegna, con esito riportato, se si toccano autenticazione, autorizzazione, upload, URL esterni, query dinamiche o dati personali (non per modifiche cosmetiche o di documentazione). Il problema si corregge in un commit `fix(security)` o, se esula dal compito, si segnala all'utente in chat, mai con una issue (`core.md` §6.22).
- **Test con input malevoli** per ogni modifica a input, autenticazione, upload o dati: rifiuto controllato, mai 500 né dato elaborato. L'elenco dei payload e degli esiti attesi è in `security-avanzata.md`, «Test di sicurezza di base» (profili `standard` e `strutturato`).
