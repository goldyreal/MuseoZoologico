# Museo Zoologico

Questa è una piccola web app statica pensata per un totem touch-screen in museo.
Il progetto non usa framework: solo HTML, CSS e JavaScript puro.

## Cosa fa

- mostra una pagina iniziale con logo e scelta lingua (italiano / inglese)
- mostra l’indice alfabetico degli animali
- lista gli animali che iniziano con una lettera scelta
- apre la scheda dettagliata di ogni animale
- ha una pagina admin nascosta dietro un long-press sul logo
- permette di modificare, aggiungere, cancellare animali
- supporta import/export JSON per salvare o caricare i dati

## Come è strutturata

- `index.html`: markup di tutte le pagine e dei modali
- `style.css`: stile responsive, layout per totem touchscreen, animazioni semplici
- `script.js`: tutta la logica dell’app
- `animals.json`: dati degli animali

## Funzionalità principali

### Navigazione e pagine

- la app usa pagine SPA nascoste/visibili con la classe `.page.active`
- `goTo(page)` cambia pagina e riporta in cima
- `animateSplash()` riavvia l’animazione del splash quando si torna alla pagina lingua

### Lingua

- `selectLang(lang)` e `switchLang(lang)` cambiano la lingua dell’interfaccia
- tutta la UI si aggiorna: titoli, etichette, pulsanti, modali, placeholder e messaggi
- la lingua influenza anche l’ordinamento della lista e le etichette delle pagine

### Indice e lista animali

- `renderAlphabet()` conta gli animali disponibili per ogni lettera
- `getActiveLetters()` calcola quali lettere hanno animali
- `showList(letter, noFade)` visualizza l’elenco per una lettera e gestisce il blocco dei bottoni
- `navigateLetter(dir)` consente di spostarsi avanti / indietro tra le lettere

### Scheda dettaglio animale

- `renderDetail(animal)` costruisce la pagina dettagliata
- la scheda mostra immagine, nome, nome scientifico, badge IUCN, tassonomia e schede informative
- la sezione `Lo sai che…` appare solo se il campo è valorizzato
- vengono evitate sezioni vuote: non vengono renderizzati blocchi senza contenuto

### Admin nascosto

- `setupHiddenAdminAccess()` attiva l’accesso admin nascosto tramite long-press sul logo
- l’admin non è un pulsante visibile nella UI pubblica
- `openAdminLogin()` mostra il modal di login admin
- `doLogin()` abilita l’admin con password, `logoutAdmin()` esce dall’area admin

### Area admin e gestione dati

- `renderAdminTable()` costruisce la tabella con tutti gli animali
- la tabella è filtrabile in tempo reale per nome IT, nome EN, nome scientifico e classe
- l’ordinamento usa la lingua corrente per scegliere quale campo usare
- `openEditAnimal(idx)` apre il modal per modificare un animale esistente
- `openAddAnimal()` apre il modal per creare un nuovo animale
- `saveAnimal()` salva i dati nel modello e ricarica la tabella
- `confirmDelete(idx)` e `deleteAnimal()` cancellano animali con conferma
- `confirmClearAll()` svuota tutto il database in memoria con conferma

### Import / export

- `exportJSON()` genera un file scaricabile `animals.json`
- `importJSON(event)` legge un file JSON esterno e lo carica in memoria
- `importJSON()` controlla che il contenuto sia un array prima di aggiornare i dati

### Messaggi e modali

- `showToast(msg, type, dur)` mostra un avviso temporaneo in basso
- il backdrop dei modali chiude il popup se si clicca fuori dal contenuto

## Note per chi gestisce il progetto

- le modifiche ai dati non vengono salvate su server: persistono solo in memoria finché la pagina è aperta
- per salvare i cambiamenti bisogna usare `Export JSON` e scaricare il file aggiornato
- per ricaricare dati diversi si usa `Import JSON`
- il login admin è pensato per essere nascosto agli utenti normali
- la pagina dettaglio non mostra sezioni vuote, quindi il catalogo resta pulito anche quando alcuni campi non sono compilati

## Come pubblicarlo

Questo progetto è una pagina statica, quindi può essere pubblicato anche su GitHub Pages semplicemente copiando i file nella root del repository.

### File da mantenere

- `index.html`
- `style.css`
- `script.js`
- `animals.json`
- `README.md`
