# belloemeglio.it, API di pubblicazione su Render (belloemeglio-api)

Istruzioni per chi sviluppa in questo repository (Claude Code in locale, thread dei progetti Claude nel cloud, Codex). Le regole stanno qui perché il clone di GitHub è l'unica cosa che ogni esecutore trova (ADR-051 D1). Il contesto locale (`.context/`, file sul Mac) resta per segreti e appunti, non per regole.

Fa parte del progetto belloemeglio: le regole generali del prodotto stanno nel CLAUDE.md di fox-0101/belloemeglio-mvp.

## Registro Agent OS (obbligatorio, vale anche nei thread dei progetti Claude)

Progetto in anagrafica: belloemeglio, tenant djungle. Le decisioni stanno in Agent OS
(connettore djungle-agent-os), non in file locali. Passa sempre tenant_slug "djungle".

Prima di scrivere codice
- Serve un BKL in_progress o un ADR in_implementation di questo progetto:
  get_next_adr({project_slug: "belloemeglio"}) oppure
  list_backlog({project_slug: "belloemeglio", status: "in_progress"}).
- Se non c'è: create_backlog_item con titolo e brief (source "agente"),
  poi fermati e chiedi l'ok. Non decidere da solo cosa sviluppare.
- Lavoro strutturale (schema, nuovo servizio, cambio di flusso): serve un ADR,
  e lo scrive Doc (invoke_agent con agent_id "AGT-8", tenant_slug "djungle"), non tu.
- Non cambiare lo stato degli ADR prima del merge.

PR
- Titolo con il codice: "BKL-NNNN: ..." oppure "ADR-NNN: ...".
- Corpo: cosa cambia, come si verifica, e una riga a sé "Chiude ADR-NNN" o
  "Chiude BKL-NNNN" quando la PR completa il lavoro.
- Si citano solo ADR di Agent OS di questo progetto.
- Merge solo con la CI verde.

Dopo il merge
- Questo repo non è il github_repo del progetto in anagrafica (è fox-0101/belloemeglio-mvp):
  il server non lega da solo le PR e i deploy di qui. Dopo il merge chiudi tu:
  close_backlog_item con il riferimento della PR e la verifica in produzione nella
  closure_note; update_adr_status implemented, implemented_by "claude-code" e
  github_ref, quando i criteri della sezione Verifica sono veri in produzione.
- Difetti o idee emersi e non fatti: create_backlog_item, un item per guasto.
- Prima di chiudere il thread salva la sessione: nel cloud l'hook non scatta.

Mandati senza codice (ADR-087 di agent-os-v2)
- Un mandato che produce un foglio, un documento, un parere o una decisione non
  apre un BKL di comodo: collega_risultato (intenzione prima di creare il file,
  poi bozza con l'ID) e alla fine consegna_mandato con le prove.
- Se collega_risultato risponde intenzione_aperta, cerca il file con quel
  riferimento e collegalo: non ricrearlo.
- Il mandato si chiude quando il committente accetta (verifica_mandato), non con
  chiudi_mandato.

## Come si lavora (BKL-0322)

Regole valide in tutti i repo del gruppo. Sono le stesse che Doc usa quando scrive BKL e ADR.

1. **Interpretazione dichiarata.** Prima di scrivere codice scegli l'interpretazione più probabile della richiesta, scrivila nella PR o nella risposta e vai avanti. Ti fermi solo dove lo chiede il Registro qui sopra (BKL/ADR, ok di Alessandro) o davanti a un passo irreversibile.
2. **Semplicità.** Scegli la soluzione più semplice che risolve il problema. Niente astrazioni, opzioni o configurazioni "per il futuro".
3. **Modifiche chirurgiche.** Tocca solo ciò che serve al BKL o all'ADR. Niente refactor, riformattazioni o pulizie non richieste. Un difetto visto e non sistemato diventa un create_backlog_item.
4. **Obiettivo verificabile.** Per un bug scrivi prima il test che lo riproduce e fallisce, poi la correzione che lo fa passare. Per una feature fissa prima il criterio che la dimostra. Poi CI verde prima del merge.

## Chiavi e segreti (BKL-0399)

Regola valida in tutti i repo del gruppo e per ogni agente. Vale quando un lavoro chiede ad Alessandro di generare o copiare una chiave (API key, token, segreto di webhook, password di servizio) e di metterla da qualche parte.

1. **Due tab aperti da te.** Apri in Chrome (Claude in Chrome; se manca, il browser integrato dell'app Claude) la pagina dove la chiave si genera o si copia, già sul punto giusto, e la pagina di destinazione (env di Vercel, secret di Supabase, Render o GitHub, impostazioni del servizio) con il nome della variabile già scritto, gli ambienti già scelti e il cursore nel campo del valore.
2. **Ad Alessandro restano tre gesti:** genera o copia, incolla, salva. Gli dici in una riga cosa fare in ciascun tab. Non deve chiederlo: è il modo di default.
3. **Il valore non lo tocchi.** Non lo leggi, non lo copi, non lo salvi: niente screenshot o lettura della pagina dopo che è comparso o è stato incollato, niente valore in chat, file, memoria, log o commit.
4. **Mai valori segnaposto.** Un valore finto accende la funzione e la fa fallire (FOX_RITORNO_TOKEN, 13/12/2026). Se la chiave non c'è ancora, la variabile non si crea.
5. **Dopo il salvataggio** verifichi solo che la variabile esista (nome e ambienti) e, se serve, fai partire il redeploy.
6. **Senza browser raggiungibile** dai i due link diretti e il nome esatto della variabile, nell'ordine in cui usarli.
