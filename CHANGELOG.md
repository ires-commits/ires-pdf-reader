## 2.14.23 — Caricamento progressivo dell’inglese

- Quando si attiva l’inglese, il Reader carica la pagina visibile e prepara le successive in sottofondo. Prosegue sulle pagine per cui il manifesto conferma una versione inglese salvata.
- La navigazione riusa le richieste in corso e le pagine già caricate. Il precaricamento si ferma tornando all’originale, cambiando lingua o chiudendo il Reader.

## 2.14.22 — Rifiniture UX validate su desktop e mobile

- Dopo i collaudi reali Chromium a 1440, 900, 390 e 320 px, migliorato il contrasto del pulsante di chiusura del lettore.
- Il segnalibro nella barra mobile si aggiunge e rimuove immediatamente, senza popup, con icona piena e stato accessibile aggiornati durante lo scorrimento.
- Il test visivo di dispositivo mobile ora simula anche il comportamento PDF.js di adattamento alla larghezza (solo nella fixture), per controllare che le pagine restino visibili oltre alla barra dei comandi.
- Nuovi controlli automatici per salvare/rimuovere segnalibri, mantenendo inalterata l'esperienza sul desktop, le traduzioni e le maschere OCR.

## 2.14.21 — Nuova esperienza desktop e mobile

- Interfaccia più essenziale e contemporanea: contrasto e tipografia IRES, barra principale con navigazione e zoom, azioni rapide **English** e **Cerca**, strumenti secondari in un pannello unico.
- Barra mobile persistente con cinque accessi immediati: **Pagine**, **Inglese**, **Cerca**, **Salva** e **Altro**; il pannello si apre sopra il dock, rispettando le aree sicure di iPhone.
- Indicatore discreto di avanzamento nel documento, stato del numero di pagine inglesi salvate e feedback visivo dei comandi selezionati.
- Ricerca rapida da tastiera Ctrl/Cmd+F, Esc per chiudere prima strumenti o navigazione, controlli con target touch e aria-expanded/pressed.
- Migliorate sidebar, miniature, focalizzazione tastiera, spaziatura desktop, mobile e schermi intermedi. Conservati scorrimento continuo, cambio pagina, OCR approvato e overlay integrale adattivo della 2.14.20.
- Tutti i test di Reader, protezione OCR, sintassi JavaScript/PHP e nuovi controlli UX sono eseguiti dalla pipeline di validazione.

## 2.14.20 — Overlay inglese integrale adattivo

- Introduce un secondo tipo di overlay direttamente sopra la pagina PDF: quando i rettangoli OCR non sono completi o non sono sicuri, visualizza il testo inglese già salvato in uno strato scorrevole dentro la pagina, senza obbligare a cambiare modalità.
- Mantiene la preferenza per gli overlay OCR tipografici completi e revisionati. Lo strato adattivo è chiaramente etichettato come impaginazione adattata, **non** come sostituzione certificata dei singoli blocchi.
- Il PDF originale resta intatto e consultabile sulla stessa pagina tramite «Mostra originale» / «Mostra inglese», con posizione di scorrimento preservata; nessun contenuto HTML non attendibile viene interpretato.
- Si attiva soltanto per contenuti scientifici con pubblicazione e SHA-256 del PDF effettivo verificati e traduzione inglese salvata per la pagina; pagine mancanti o non verificate restano originali.
- Anche la lettura scientifica continua usa l'overlay adattivo dentro il PDF per le pagine senza OCR integrale; non produce false approvazioni OCR e non usa API AI a pagamento.
- Nuovi test automatici per autenticazione della pagina, modalità originale/inglese, testo integrale e assenza di regressioni nelle maschere OCR.

## 2.14.19 — Disponibilità inglese visibile nel Reader

- Una sola richiesta pubblica, di sola lettura e senza AI, indica quali pagine della pubblicazione scientifica hanno una traduzione inglese salvata e quali hanno un overlay OCR approvato e completo.
- Pagine EN evidenziate nella navigazione, nelle miniature e nel numero di pagina durante lo scorrimento. Blu = testo inglese salvato; verde = overlay inglese verificato sul PDF originale. Le bozze non sono segnalate come attive.
- Riepilogo pagine, pulsante «Prova il prossimo overlay» e aggiornamento manuale dello stato senza riaprire il PDF.
- Verifiche dell'identità della pubblicazione, hash SHA-256 del PDF effettivamente aperto e vincoli alle traduzioni/approvazioni correnti. Nessuna modifica ai dati e zero costi API AI.

## 2.14.18 — Lettura scientifica ibrida, pagina per pagina

- Unifica in un unico scorrimento verticale il PDF originale con overlay OCR inglese completo e approvato e la lettura inglese ottimizzata delle pagine senza overlay completo.
- Il Reader decide la presentazione per ciascuna pagina verificata: overlay OCR con geometria confermata, altrimenti traduzione inglese integrale già salvata; una geometria indicativa non viene trattata come approvazione.
- Riutilizza il renderer OCR esistente per maschere e fitting. Se un blocco non entra nell'area approvata, ripiega sulla traduzione integrale salvata invece di mostrare un overlay incompleto.
- Carica in prossimità dello scorrimento e libera i canvas PDF lontani, conservando la posizione della pagina. La vista continua mantiene navigazione, selezioni, link e citazioni.
- Nessuna nuova chiamata AI, modifica delle traduzioni, approvazione automatica o incremento del budget.

## 2.14.17 — Scorrimento continuo e link precisi nelle traduzioni

- Il Reader PDF usa esclusivamente lo scorrimento continuo: rimosso il pulsante «Singola», con navigazione nativa tramite rotellina, tocco, tastiera e i comandi precedente/successiva.
- La lettura inglese ottimizzata delle pubblicazioni scientifiche è un documento scorrevole senza interruzioni: le pagine vengono caricate dal testo inglese già salvato in prossimità della visualizzazione, anche per rapporti lunghi.
- Non passa automaticamente dal testo ottimizzato al PDF quando si incontra una pagina con overlay già approvato: l'utente può scegliere «Vista PDF» e ritrovare la pagina corrispondente con l'overlay.
- Condivisione e citazioni: i collegamenti PDF già esistenti (#page, #text e coordinate start/end) restano compatibili e raggiungono il passaggio evidenziato; dai paragrafi inglesi si può creare un link diretto alla pagina e al testo selezionato, che apre la lettura inglese e lo evidenzia.
- Anche il testo inglese selezionato in un overlay OCR approvato può generare link e citazioni, risolti sulla corrispondente traduzione salvata; gli ancoraggi inglesi contengono indice del paragrafo e offset per distinguere occorrenze ripetute.
- Le letture scientifiche si caricano esclusivamente dal database locale verificato sul PDF aperto, senza chiamate di traduzione AI e senza attivare bozze o modificare testi archiviati.

## 2.14.16 — English integrale nel Reader per documenti scientifici

- Una sola attivazione della traduzione inglese consente di consultare tutte le pagine scientifiche con testo inglese salvato, senza richiedere una conferma per pagina.
- Se il layout OCR della pagina è approvato e completo, mostra l'inglese direttamente sul PDF originale, conservando grafica e coordinate.
- Per le pagine senza layout approvato o con overlay parziale, passa automaticamente alla lettura inglese integrale salvata: non mostra una pagina mista italiano/inglese come se fosse completa.
- Pagina precedente/successiva e selezione numero pagina funzionano anche in lettura inglese, aggiornando testo e posizione. Tornando su una pagina con overlay completo, il Reader ripristina il PDF automaticamente; una lettura esplicitamente scelta dall'utente resta invece attiva.
- Il lettore può tornare all'originale per la pagina corrente; quando si cambia pagina l'automatismo torna disponibile. Un testo salvato mancante o non verificato non viene mostrato come traduzione completa.
- Nessuna nuova chiamata AI, nessuna modifica alle traduzioni archiviate e nessuna approvazione automatica degli overlay.

## 2.14.15 — collegamento verificato tra PDF, traduzioni salvate e layout OCR

- Pubblicazione verificata sul PDF effettivamente aperto: URL canonico sul server, SHA-256 dei byte caricati dal Reader, pagina e lingua negli endpoint. Un ID di un'altra pubblicazione non può produrre un overlay sul documento corrente.
- ID preservato nei pulsanti, nei collegamenti a pagina intera e nella condivisione. I vecchi collegamenti recuperano l'associazione solo mediante una corrispondenza univoca con l'allegato principale.
- Per le traduzioni scientifiche salvate, il comando amministrativo «Prepara layout OCR» apre la pagina corretta del laboratorio OCR, riutilizzando il testo salvato. Eliminata la rigenerazione dei singoli blocchi PDF.js e l'uso della vecchia cache come sostituto del layout revisionato.
- Distinti «Testo tradotto salvato» e «Layout OCR da preparare o approvare». Gli overlay approvati rimangono prioritari; al ritorno dalla preparazione OCR il Reader controlla automaticamente attivazioni e disattivazioni.
- L'opzione «Usa solo traduzioni salvate» è applicata sia nel browser sia nell'endpoint server; nessuna nuova chiamata al fornitore quando attiva.
- Test di comportamento per associazioni, hash, riuso senza provider e controlli server; regressione OCR del renderer su PR.

## 2.14.5 — overlay da Produzione Scientifica
- Lettura endpoint /wp-json/ires-ps/v1/translation-blocks/{publicationId}/{page}.
- Overlay solo con overlayAvailable=true e blocchi verified, tradotti e geometricamente validi; coordinate PDF.js viewport scala 1, origine in alto a sinistra.
- Scala basata sulla larghezza effettiva del canvas rispetto a metadata.pageWidth; il reader usa la rotazione nativa della pagina.
- Fallback alla vista di lettura quando readingTranslation e disponibile e gli overlay non sono verificati.
- Nessuna scrittura nel database Produzione Scientifica e nessuna chiamata AI per le pagine gia tradotte.
- Limitazioni: associazione pubblicazione tramite classe body postid-ID; verificare il funzionamento in overlay aperti da archivi e in modalita pagina dedicata. Test WordPress end-to-end non eseguiti.

## 2.14.4 — lettura traduzioni Produzione Scientifica
- Endpoint REST pubblico di sola lettura per le traduzioni inglesi salvate nella tabella ires_ps_translated_pages.
- Verifica pubblicazione pubblicata, lingua inglese e corrispondenza con l'hash del PDF indicizzato; nessuna chiamata Gemini e nessuna modifica ai dati dell'altro plugin.
- Nelle pagine singole WordPress delle pubblicazioni, il lettore prova prima la traduzione scientifica e la presenta nella vista lettura con paragrafi.
- Se manca una traduzione valida resta disponibile il comportamento precedente (cache PDF Reader o traduzione in tempo reale, salvo opzione sola lettura).
- Limite: la traduzione scientifica e testo di pagina, non blocchi geometrici; quindi viene mostrata in vista lettura, non come overlay sul PDF. L'associazione automatica richiede la classe body WordPress postid-ID.
- Nessun motore batch nel PDF Reader.

## 2.14.3 — lettura delle traduzioni condivise
- PDF Reader non contiene piu alcuna pagina o funzione amministrativa di traduzione batch.
- Il lettore consulta prima la tabella condivisa MySQL tramite l'API translation-cache, poi la cache locale IndexedDB.
- Nuova opzione nelle impostazioni: "Usa solo traduzioni salvate nel database"; quando attiva non chiama i motori di traduzione in tempo reale per le pagine mancanti.
- Corretto un ramo irraggiungibile che impediva il passaggio automatico alla vista lettura delle tabelle tradotte presenti in cache.
- Compatibilita iniziale con il formato esistente (blocks/tableRows e chiavi v1 PDF fingerprint/pagina/lingua/hash testo). Il plugin che produce il batch dovra scrivere esattamente tale formato, oppure sara necessaria una futura API di compatibilita.
- Modalita database-only disattivata per impostazione predefinita, per non interrompere la traduzione attuale prima del popolamento dell'archivio.

## 2.14.2 — preparazione traduzione batch inglese
- Aggiunta pagina Produzione Scientifica > Traduzioni AI con scansione amministrativa delle pubblicazioni e rilevamento dei PDF.
- Inventario persistente nel database WordPress, conteggio record già presenti nella tabella delle traduzioni e diagnostica delle pubblicazioni senza PDF.
- Fase preflight senza costi: nessuna traduzione massiva avviata. Restano da implementare estrazione PDF server-side, coda batch, mapping stabile pagine/chiavi e validazione delle tabelle.

## 2.14.1
- PDF Reader riutilizza automaticamente la chiave Gemini già configurata in Produzione Scientifica tramite ires_ps_gemini_api_key(), GEMINI_API_KEY in wp-config.php o variabile ambiente.
- Nessuna seconda chiave necessaria; le credenziali non vengono inviate al browser.
- Pilota inglese ancora attivabile manualmente dalle impostazioni del PDF Reader e riservato agli amministratori.


## 2.14.0 — pilota AI inglese
- Aggiunto Gemini 2.5 Flash-Lite come motore opzionale, con chiave API custodita nelle impostazioni WordPress e chiamate server-side.
- Pilota limitato agli amministratori e alla traduzione italiano-inglese, con massimo 100 richieste non in cache al giorno; nessuna chiamata AI a pagamento da visitatori anonimi.
- Traduzioni delle pagine e delle tabelle salvabili nella tabella MySQL condivisa del plugin; lettura pubblica delle traduzioni già presenti.
- Restano da verificare su sito reale qualità delle tabelle, consumi e performance. Il modello non viene attivato finché l'amministratore non seleziona Gemini e inserisce la chiave.

## 2.12.4 — 28 ottobre 2026
- Riallineato il versioning alla 2.12.3 già installata, evitando la regressione introdotta dalla numerazione 2.11.3.
- Conservate le correzioni del pannello aggiornamenti condiviso e quelle alla traduzione presenti nel ramo principale.

## 2.11.3
- Rimossa la diagnostica aggiornamenti ridondante dalla pagina impostazioni; rimane il pannello aggiornamenti condiviso.
- Corretto Aggiorna singolarmente con handler condiviso e selezione del plugin; note di rilascio richiudibili.

## 2.11.2

## 2.12.2
- Aggiornamenti GitHub: ritorno alla pagina di provenienza per aggiornamenti singoli e congiunti; origine validata e conservata nelle richieste amministrative.

- Pannello condiviso degli aggiornamenti IRES con versioni e note delle release.
- Controllo congiunto e aggiornamento sequenziale di entrambi i plugin quando necessario.

# Changelog

## 2.13.9
- Prima ricostruzione delle tabelle in modalità Lettura tradotta: righe e colonne HTML, traduzione separata delle celle testuali e conservazione letterale delle celle numeriche.
- Layout tabellare responsive con scorrimento orizzontale su mobile e intestazioni distinguibili.
- Cache dedicata table-v1 per evitare collisioni con le traduzioni a blocchi.
- In caso di mancato riconoscimento strutturale resta la protezione della versione precedente: nessun overlay distruttivo.
- Limitazione: estrazione geometrica euristica; tabelle unite, multilinea o con più tabelle sulla stessa pagina richiedono ulteriore verifica e affinamento.


## 2.13.8
- Protezione conservativa per pagine con tabelle: rilevamento preliminare di righe con colonne numeriche ripetute; overlay tradotti disattivati sulle pagine riconosciute per non alterare la relazione tra etichette e valori.
- Avviso Glass non invasivo nella lingua dell'interfaccia (IT, EN, FR, DE, ES, PT); il PDF originale rimane leggibile.
- La traduzione automatica di celle e tabelle non è ancora implementata: richiederà ricostruzione geometrica e verifica della corrispondenza dati.
- Riconoscimento euristico da validare su PDF diversi, incluse tabelle senza colonne numeriche.


## 2.13.7
- Indicatore di traduzione montato direttamente nel contenitore visibile del lettore, non più nel flusso delle pagine PDF.
- Posizionamento flottante fisso nella parte inferiore della vista, visibile anche scorrendo il PDF o la lettura tradotta; supporto safe-area su iPhone.
- Percentuale e barra di progresso mantenute, con messaggi nella lingua dell'interfaccia.
- Correzione da verificare visivamente su desktop e iOS.


## 2.13.5
- Indicatore di traduzione ancorato al lettore, sempre visibile durante lo scorrimento del PDF e nella lettura ottimizzata.
- Barra di avanzamento sottile in stile Glass, percentuale e messaggi nella lingua dell'interfaccia.
- Gli errori e il pulsante Riprova rimangono accessibili nell'indicatore flottante.


## 2.13.4
- Messaggio esplicativo elegante al primo passaggio automatico alla lettura ottimizzata, con scelta reversibile.
- Testi della modalità tradotta localizzati in italiano, inglese, francese, tedesco, spagnolo e portoghese secondo la lingua dell'interfaccia utente.
- Se l'utente torna al PDF, la modalità ottimizzata non viene riattivata automaticamente durante la stessa sessione di traduzione.
- Indicazione permanente che la struttura della versione tradotta può differire dal PDF originale.


## 2.13.3
- Indici tradotti come righe separate, con numeri di pagina allineati a destra e separatori discreti.
- Corrette le sequenze di newline letterali e la ricomposizione delle righe dell'indice; i numeri di pagina non sono inviati al traduttore.
- Nuova versione delle chiavi cache per evitare il riutilizzo di vecchie traduzioni con layout errato.
- Richiesta verifica visiva in browser prima di avviare la pretraduzione massiva.


## 2.13.2
- Correzione degli indici e delle pagine a struttura complessa: passaggio automatico alla modalità Lettura tradotta, evitando riquadri sovrapposti e testi troncati.
- Pulizia dei separatori di paragrafo e delle sequenze puntinate nella visualizzazione fluida.
- Ripristinato il collegamento effettivo alla cache condivisa WordPress, prima della traduzione e al completamento della pagina.
- L'overlay sul PDF rimane per le pagine semplici; serve ulteriore test visuale su iOS e desktop.


## 2.13.1
- Overlay Glass più uniforme, con sfocatura delicata, bordi ridotti e caratteri più leggibili.
- Nuova modalità Lettura tradotta: pagina editoriale fluida, testo senza ritagli e pulsante per tornare al PDF.
- Migliore gestione dei separatori di paragrafo nella modalità di lettura.
- Le traduzioni continuano a usare cache locale e condivisa introdotte nella 2.13.0.


## 2.13.0
- Overlay tradotto Glass: sfondo chiaro satinato, sfocatura moderata del PDF sottostante, tipografia di sistema, contrasto e fallback per ridotta trasparenza.
- Cache condivisa delle traduzioni per pagina in MySQL WordPress: chiave con fingerprint PDF, pagina, lingua e hash del testo; recupero prima di avviare il modello neurale.
- Lettura pubblica della cache; pubblicazione delle traduzioni condivise limitata agli amministratori autenticati per evitare avvelenamento dei risultati da parte di visitatori anonimi. I visitatori mantengono la cache locale IndexedDB.
- Scorrimento: annulla il lavoro Web Worker della pagina precedente e dà priorità alla nuova pagina visibile.
- Restano da completare: distribuzione self-hosted dei modelli e delle librerie WebAssembly (attualmente caricati da CDN/Hugging Face), benchmarking su dispositivi e procedura di validazione delle traduzioni prima della pubblicazione condivisa.


## 2.12.3
- Ridotto il numero massimo di token generati dal motore locale in proporzione alla lunghezza del testo: evita che titoli brevi dell'indice inneschino decodifiche molto lunghe.
- Segmenti fino a 450 byte e watchdog di 25 secondi per richiesta; eventuali errori restano visibili con pulsante Riprova.
- Correzione mirata al caso indice PDF con avanzamento fermo al 25%; comportamento reale ancora da verificare nel browser dell'utente.


## 2.12.1
- Watchdog di 45 secondi per ogni richiesta al motore neurale: un'elaborazione bloccata viene interrotta e il Web Worker ricreato, anziché lasciare la percentuale congelata indefinitamente.
- Segmenti di traduzione ridotti a 1200 byte per limitare il carico di inferenza per richiesta.
- Ripristinato l'aggiornamento del pannello di traduzione quando una pagina viene caricata dalla cache persistente.
- Il progresso continua a misurare i blocchi completati: durante la prima inizializzazione del modello può rimanere fermo finché il blocco in corso non termina.


## 2.12.0
- Indicatore "Translating" esclusivamente sulla pagina attiva, selezionata dal centro dell'area di lettura; nessun indicatore sulle altre pagine.
- Avanzamento percentuale reale per blocchi tradotti nella pagina (0–100%), senza stime artificiali durante il caricamento iniziale del modello.
- Cache persistente IndexedDB nel browser per pagina e lingua, con chiave basata su fingerprint PDF e hash SHA-256 del testo originale: riapertura senza ritradurre la pagina già completata sullo stesso browser.
- La cache conserva i blocchi e le coordinate dell'overlay, non solo il testo.
- Scorrimento: elimina le pagine obsolete dalla coda e non memorizza traduzioni incomplete.
- Limite attuale: la cache è per browser/dispositivo, non condivisa fra visitatori; una cache condivisa WordPress richiede controlli di integrità e sicurezza separati.


## 2.11.1
- Risolto il blocco dell'interfaccia durante la traduzione neurale: download, inizializzazione e inferenza del modello vengono eseguiti in un Web Worker separato dal thread del lettore PDF.
- La coda traduce esclusivamente la pagina attualmente al centro dell'area visibile, senza precaricare pagine adiacenti; interrompe l'elaborazione dei blocchi successivi se cambia pagina.
- Mantiene la cache delle pagine già tradotte e l'opzione di fallback remoto.
- Nota: il primo download del modello può essere lungo; la compatibilità con Safari/iOS resta da collaudare su dispositivo.


## 2.11.0
- Primo motore neurale locale OPUS-MT per la traduzione italiano → inglese negli overlay del PDF Reader, via Transformers.js e ONNX Runtime Web (WebAssembly).
- Traduzione senza chiave API né quota di caratteri per questa coppia linguistica; download iniziale di librerie e modello da CDN/Hugging Face, con cache browser.
- Provider remoto configurato resta fallback facoltativo quando la traduzione locale non funziona.
- Limiti: qualità, compatibilità Safari/iOS e prestazioni ancora da verificare sul sito; le altre lingue richiedono modelli aggiuntivi; non è ancora una soluzione interamente self-hosted.


## 2.10.3
- Retry automatico con attesa progressiva per le pagine la cui traduzione fallisce temporaneamente.
- Cache lato server per ridurre richieste ripetute al provider e l'incidenza dei limiti orari.
- Gli errori di traduzione non bloccano più definitivamente una pagina durante la sessione.



## 2.10.0
- Traduzione automatica per tutte le pagine visibili, con indicatori localizzati per pagina durante l'elaborazione.
- Invito alla traduzione per browser in inglese, francese, tedesco, spagnolo e portoghese; nessuna trasmissione automatica del testo prima del consenso.
- Localizzazione iniziale dei comandi principali del lettore secondo la lingua del browser, con inglese come fallback.
- Correzione della gestione della coda e delle pagine già tradotte, limitazione degli overlay alle pagine visibili.
- Adeguamento della soglia oraria delle richieste di traduzione server per documenti multipagina.



## 1.2.0
- Lettore PDF con visualizzazione in overlay e pagina dedicata.
- Integrazione automatica sperimentale con il tipo contenuto `pubblicazione`.
- Controllo aggiornamenti tramite release pubbliche GitHub.
- Pipeline GitHub Actions per creare lo ZIP delle release.

