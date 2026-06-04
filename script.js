// ── STATE ──────────────────────────────────────────────────
    let ANIMALS = [];
    let currentLang = 'it';
    let currentLetter = '';
    let currentAnimalIdx = -1;
    let currentLetterAnimals = [];
    let isAdmin = false;
    let editingIndex = null;

    const ADMIN_PASSWORD = 'museo2024';
    const LOGO_LONGPRESS_MS = 3000;
    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

    function setupHiddenAdminAccess() {
      const logos = document.querySelectorAll('#page-alpha .tb-logo, #page-list .tb-logo, #page-detail .tb-logo');
      logos.forEach(logo => {
        let longPressTimer = null;
        let longPressTriggered = false;

        const cancelPress = () => {
          if (longPressTimer) {
            clearTimeout(longPressTimer);
            longPressTimer = null;
          }
        };

        const startPress = () => {
          cancelPress();
          longPressTriggered = false;
          longPressTimer = setTimeout(() => {
            longPressTriggered = true;
            openAdminLogin();
            longPressTimer = null;
          }, LOGO_LONGPRESS_MS);
        };

        logo.addEventListener('pointerdown', startPress);
        logo.addEventListener('touchstart', startPress);
        logo.addEventListener('pointerup', cancelPress);
        logo.addEventListener('pointerleave', cancelPress);
        logo.addEventListener('touchend', cancelPress);
        logo.addEventListener('touchcancel', cancelPress);

        logo.addEventListener('click', e => {
          if (longPressTriggered) {
            e.preventDefault();
            e.stopImmediatePropagation();
            longPressTriggered = false;
            return;
          }
          goTo('alpha');
        }, true);
      });
    }

    // ── INIT ───────────────────────────────────────────────────
    async function loadData() {
      try {
        const res = await fetch('animals.json');
        if (!res.ok) throw new Error('not found');
        ANIMALS = await res.json();
        showToast('✓ ' + ANIMALS.length + ' animali caricati', 'ok');
      } catch (e) {
        showToast('animals.json non trovato – mettilo nella stessa cartella', 'err', 8000);
        ANIMALS = [];
      }
    }

    // ── NAVIGATION ─────────────────────────────────────────────
    function goTo(page) {
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      document.getElementById('page-' + page).classList.add('active');
      // if returning to splash, play a subtle appear animation
      if (page === 'lang') animateSplash();
      window.scrollTo(0, 0);
    }

    

    function animateSplash() {
      const wrap = document.querySelector('#page-lang .splash-wrap');
      if (!wrap) return;
      wrap.classList.remove('animate');
      // trigger reflow to restart animation
      void wrap.offsetWidth;
      wrap.classList.add('animate');
      // remove animation class after it finishes
      clearTimeout(wrap._splashAnimTimer);
      wrap._splashAnimTimer = setTimeout(() => wrap.classList.remove('animate'), 800);
    }

    

    function esc(s) {
      return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function setText(id, value) {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    }

    function setPlaceholder(id, value) {
      const el = document.getElementById(id);
      if (el) el.placeholder = value;
    }

    // ── LANGUAGE ───────────────────────────────────────────────
    function selectLang(lang) {
      currentLang = lang;
      updateLangUI();
      renderAlphabet();
      goTo('alpha');
    }

    function switchLang(lang) {
      if (lang === currentLang) return;
      const activePageId = document.querySelector('.page.active')?.id || '';
      currentLang = lang;
      updateLangUI();

      if (activePageId === 'page-detail' && currentAnimalIdx >= 0) {
        // Stay on same animal, rebuild letter context for new language, re-render
        rebuildLetterContext();
        renderDetail(currentLetterAnimals[currentAnimalIdx] || currentLetterAnimals[0]);
        renderAlphabet();
      } else if (activePageId === 'page-list') {
        renderAlphabet();
        showList(currentLetter, true);
      } else if (activePageId === 'page-admin') {
        renderAdminTable();
      } else {
        renderAlphabet();
      }
    }

    function rebuildLetterContext() {
      if (!currentLetter) return;
      const nameKey = currentLang === 'it' ? 'name_it' : 'name_en';
      const oldAnimal = currentLetterAnimals[currentAnimalIdx];
      currentLetterAnimals = ANIMALS
        .filter(a => (a[nameKey] || '')[0]?.toUpperCase() === currentLetter)
        .sort((a, b) => (a[nameKey] || '').localeCompare(b[nameKey] || ''));
      // Try to keep same animal by id
      if (oldAnimal) {
        const newIdx = currentLetterAnimals.findIndex(a => a.id === oldAnimal.id);
        currentAnimalIdx = newIdx >= 0 ? newIdx : Math.min(currentAnimalIdx, currentLetterAnimals.length - 1);
      }
    }

    function updateLangUI() {
      const isIT = currentLang === 'it';
      ['lpa', 'lpb', 'lpc', 'lpd'].forEach(prefix => {
        const it = document.getElementById(prefix + '-it');
        const en = document.getElementById(prefix + '-en');
        if (it) it.classList.toggle('active', isIT);
        if (en) en.classList.toggle('active', !isIT);
      });
      setText('tb-subtitle', isIT ? 'Indice Animali' : 'Animal Index');
      setText('tb2-subtitle', isIT ? 'Indice Animali' : 'Animal Index');
      setText('tb3-subtitle', isIT ? 'Scheda Animale' : 'Animal Card');
      setText('tb4-subtitle', isIT ? 'Pannello Admin' : 'Admin Panel');

      document.querySelectorAll('.logo-main').forEach(el => {
        el.textContent = isIT ? 'Museo Zoologico' : 'Zoological Museum';
      });

      document.querySelectorAll('.lang-pill').forEach(p => {
        p.classList.toggle('lang-it', isIT);
        p.classList.toggle('lang-en', !isIT);
      });

      setText('admin-title-main', isIT ? 'Gestione Museo' : 'Museum Management');
      setText('admin-subtitle-main', isIT ? 'Dashboard Amministrativa' : 'Administrative Dashboard');
      setText('admin-stat-lbl', isIT ? 'Animali nel database' : 'Animals in database');
      setText('btn-export-json', isIT ? 'Esporta JSON' : 'Export JSON');
      setText('btn-import-json', isIT ? 'Importa JSON' : 'Import JSON');
      setText('btn-clear-all', isIT ? 'Svuota' : 'Clear All');
      setText('btn-add-animal', isIT ? 'Aggiungi' : 'Add Animal');
      setText('admin-th-it', isIT ? 'Nome IT' : 'Name IT');
      setText('admin-th-en', isIT ? 'Nome EN' : 'Name EN');
      setText('admin-th-scientific', isIT ? 'Nome Scientifico' : 'Scientific Name');
      setText('admin-th-class', isIT ? 'Classe' : 'Class');
      setText('admin-th-status', isIT ? 'Conserv.' : 'Status');
      setText('admin-th-actions', isIT ? 'Azioni' : 'Actions');
      setText('admin-empty-text', isIT ? 'Nessun animale trovato' : 'No animals found');
      setText('login-title', isIT ? 'Accesso Admin' : 'Admin Login');
      setText('login-password-label', isIT ? 'Password' : 'Password');
      setText('login-err', isIT ? 'Password errata' : 'Wrong password');
      setText('login-submit', isIT ? 'Accedi' : 'Login');
      setText('ef-name_it-label', isIT ? 'Nome Italiano' : 'Italian Name');
      setText('ef-name_en-label', isIT ? 'Nome Inglese' : 'English Name');
      setText('ef-scientific_name-label', isIT ? 'Nome Scientifico' : 'Scientific Name');
      setText('ef-status_code-label', isIT ? 'Codice Conservazione' : 'Conservation Code');
      setText('ef-description_it-label', isIT ? 'Descrizione (Italiano)' : 'Description (Italian)');
      setText('ef-description_en-label', isIT ? 'Description (English)' : 'Description (English)');
      setText('ef-distribution-label', isIT ? 'Distribuzione' : 'Distribution');
      setText('ef-dimensions-label', isIT ? 'Dimensioni' : 'Dimensions');
      setText('ef-habitat-label', isIT ? 'Habitat' : 'Habitat');
      setText('ef-more_info_it-label', isIT ? 'Altre Info (IT)' : 'More Info (IT)');
      setText('ef-more_info_en-label', isIT ? 'More Info (EN)' : 'More Info (EN)');
      setText('ef-trivia_it-label', isIT ? 'Lo sai che… (IT)' : 'Did you know… (IT)');
      setText('ef-trivia_en-label', isIT ? 'Did You Know… (EN)' : 'Did You Know… (EN)');
      setText('ef-class-label', isIT ? 'Classe' : 'Class');
      setText('ef-order-label', isIT ? 'Ordine' : 'Order');
      setText('ef-family-label', isIT ? 'Famiglia' : 'Family');
      setText('ef-iucn_url-label', isIT ? 'URL IUCN' : 'IUCN URL');
      setText('ef-image_url-label', isIT ? 'URL Immagine' : 'Image URL');
      setText('btn-cancel-edit', isIT ? 'Annulla' : 'Cancel');
      setText('btn-delete-animal', isIT ? 'Elimina' : 'Delete');
      setText('btn-save-animal', isIT ? 'Salva' : 'Save');
      setPlaceholder('admin-search', isIT ? 'Cerca per nome, latino o classe…' : 'Search by name, latin or class…');

      const editModal = document.getElementById('modal-edit');
      if (editModal && editModal.classList.contains('open')) {
        const titleEl = document.getElementById('edit-modal-title');
        if (titleEl) {
          if (editingIndex === null) {
            titleEl.textContent = isIT ? 'Aggiungi Animale' : 'Add Animal';
          } else {
            const a = ANIMALS[editingIndex];
            const prefix = isIT ? 'Modifica: ' : 'Edit: ';
            titleEl.textContent = prefix + (a ? (a.name_it || a.name_en || '') : '');
          }
        }
      }
    }

    // ── ALPHABET ───────────────────────────────────────────────
    function renderAlphabet() {
      const nameKey = currentLang === 'it' ? 'name_it' : 'name_en';
      const counts = {};
      ANIMALS.forEach(a => {
        const l = (a[nameKey] || '')[0]?.toUpperCase();
        if (l) counts[l] = (counts[l] || 0) + 1;
      });
      let total = 0;
      const countValues = Object.values(counts);
      for (let i = 0; i < countValues.length; i++) {
        total = total + countValues[i];
      }
      document.getElementById('alpha-stat').textContent =
        (currentLang === 'it' ? 'ANIMALI: ' : 'ANIMALS: ') + total;
      document.getElementById('alpha-heading').textContent =
        currentLang === 'it' ? 'Scegli una Lettera' : 'Choose a Letter';

      const grid = document.getElementById('alpha-grid');
      grid.innerHTML = '';
      ALPHABET.forEach(l => {
        const cnt = counts[l] || 0;
        const btn = document.createElement('button');
        btn.className = 'alpha-key ' + (cnt ? 'has' : 'off');
        btn.innerHTML = l + (cnt ? `<span class="kc">${cnt}</span>` : '');
        if (cnt) btn.onclick = () => showList(l);
        grid.appendChild(btn);
      });
      if (isAdmin) document.getElementById('admin-stat-val').textContent = ANIMALS.length;
    }

    // ── ACTIVE LETTERS ─────────────────────────────────────────
    function getActiveLetters() {
      const nameKey = currentLang === 'it' ? 'name_it' : 'name_en';
      const set = {};
      for (let i = 0; i < ANIMALS.length; i++) {
        const a = ANIMALS[i];
        const name = a[nameKey] || '';
        const l = name[0] ? name[0].toUpperCase() : '';
        if (l) set[l] = true;
      }
      const active = [];
      for (let j = 0; j < ALPHABET.length; j++) {
        const letter = ALPHABET[j];
        if (set[letter]) active.push(letter);
      }
      return active;
    }

    // ── LIST ───────────────────────────────────────────────────
    function showList(letter, noFade) {
      currentLetter = letter;
      const nameKey = currentLang === 'it' ? 'name_it' : 'name_en';
      const animals = [];
      for (let i = 0; i < ANIMALS.length; i++) {
        const a = ANIMALS[i];
        const name = a[nameKey] || '';
        const first = name[0] ? name[0].toUpperCase() : '';
        if (first === letter) animals.push(a);
      }
      animals.sort(function(a, b) {
        const left = a[nameKey] || '';
        const right = b[nameKey] || '';
        return left.localeCompare(right);
      });
      currentLetterAnimals = animals;

      const active = getActiveLetters();
      const idx = active.indexOf(letter);

      document.getElementById('list-letter-hero').textContent = letter;
      document.getElementById('list-letter-pos').textContent = (idx + 1) + ' / ' + active.length;
      document.getElementById('list-heading').textContent =
        currentLang === 'it'
          ? `Animali con la lettera ${letter}`
          : `Animals starting with ${letter}`;

      document.getElementById('list-prev').disabled = idx <= 0;
      document.getElementById('list-next').disabled = idx >= active.length - 1;

      const grid = document.getElementById('animals-grid');
      grid.innerHTML = '';
      if (!noFade) { grid.classList.remove('fade-in'); void grid.offsetWidth; grid.classList.add('fade-in'); }

      if (!animals.length) {
        grid.innerHTML = '<div class="empty-letter">Nessun animale trovato.</div>';
      } else {
        animals.forEach((a, i) => {
          const card = document.createElement('div');
          card.className = 'animal-card';
          const name = esc(a[nameKey] || '');
          const tax = [a.class, a.order, a.family].filter(Boolean)
            .map(t => `<span>${esc(t)}</span>`).join(' · ');
          card.innerHTML = `
        <div class="ac-name">${name}</div>
        <div class="ac-latin">${esc(a.scientific_name || '')}</div>
        <div class="ac-tax">${tax}</div>`;
          card.onclick = () => { currentAnimalIdx = i; renderDetail(a); };
          grid.appendChild(card);
        });
      }
      goTo('list');
    }

    function navigateLetter(dir) {
      const active = getActiveLetters();
      const idx = active.indexOf(currentLetter) + dir;
      if (idx >= 0 && idx < active.length) showList(active[idx]);
    }

    // ── DETAIL ─────────────────────────────────────────────────
    function navigateAnimal(dir) {
      const next = currentAnimalIdx + dir;
      if (next >= 0 && next < currentLetterAnimals.length) {
        currentAnimalIdx = next;
        renderDetail(currentLetterAnimals[next]);
      }
    }

    function conClass(code) {
      const map = { LC: 'con-lc', NT: 'con-nt', VU: 'con-vu', EN: 'con-en', CR: 'con-cr' };
      return map[(code || '').toUpperCase()] || 'con-other';
    }

    function conLabel(a) {
      const isIT = currentLang === 'it';
      if (isIT && a.conservation_it) return a.conservation_it;
      if (!isIT && a.conservation_en) return a.conservation_en;
      const code = (a.status_code || '').toUpperCase();
      switch (code) {
        case 'LC':
          return isIT ? 'Minor Preoccupazione' : 'Least Concern';
        case 'NT':
          return isIT ? 'Quasi Minacciata' : 'Near Threatened';
        case 'VU':
          return isIT ? 'Vulnerabile' : 'Vulnerable';
        case 'EN':
          return isIT ? 'In Pericolo' : 'Endangered';
        case 'CR':
          return isIT ? 'In Pericolo Critico' : 'Critically Endangered';
        default:
          return a.status_code || '';
      }
    }

    function renderDetail(animal) {
      const isIT = currentLang === 'it';
      const L = isIT ? {
        description: 'Descrizione', distribution: 'Distribuzione',
        dimensions: 'Dimensioni', habitat: 'Habitat',
        more_info: 'Altre Informazioni', trivia: 'Lo sai che…',
        cardLabel: 'Scheda Animale',
      } : {
        description: 'Description', distribution: 'Distribution',
        dimensions: 'Dimensions', habitat: 'Habitat',
        more_info: 'More Information', trivia: 'Did You Know…',
        cardLabel: 'Animal Card',
      };

      document.getElementById('tb3-subtitle').textContent = L.cardLabel;
      document.getElementById('detail-back-btn').onclick = () => showList(currentLetter, true);

      document.getElementById('detail-prev').disabled = currentAnimalIdx <= 0;
      document.getElementById('detail-next').disabled = currentAnimalIdx >= currentLetterAnimals.length - 1;
      document.getElementById('detail-counter').textContent =
        (currentAnimalIdx + 1) + ' / ' + currentLetterAnimals.length;

      const nameKey = isIT ? 'name_it' : 'name_en';
      const descKey = isIT ? 'description_it' : 'description_en';
      const moreKey = isIT ? 'more_info_it' : 'more_info_en';
      const trivKey = isIT ? 'trivia_it' : 'trivia_en';

      const taxTags = [animal.class, animal.order, animal.family]
        .filter(Boolean).map(t => `<span class="tax-chip">${esc(t)}</span>`).join('');
      const label = conLabel(animal);
      const conBadge = label
        ? `<span class="con-badge ${conClass(animal.status_code)}">${esc(animal.status_code)} · ${esc(label)}</span>` : '';
      const iucnLink = animal.iucn_url
        ? `<a class="iucn-link" href="${esc(animal.iucn_url)}" target="_blank" rel="noopener">↗ IUCN RedList</a>` : '';

      function card(title, text, full) {
        if (!text || !text.trim()) return '';
        return `<div class="detail-card${full ? ' detail-full' : ''}">
      <div class="detail-card-title">${title}</div>
      <div class="detail-card-text">${esc(text)}</div>
    </div>`;
      }

      const trivText = animal[trivKey];
      const dykCard = trivText && trivText.trim()
        ? `<div class="dyk-card">
        <div class="detail-card-title">★ ${L.trivia}</div>
        <div class="detail-card-text">${esc(trivText)}</div>
       </div>` : '';

      const heroImage = animal.image_url
        ? `<div class="detail-hero-img"><img src="${esc(animal.image_url)}" alt="${esc(animal[nameKey] || animal.name_en || animal.name_it)}"></div>`
        : '';

      document.getElementById('detail-body').innerHTML = `
    <div class="detail-hero fade-in">
      ${heroImage}
      <div class="detail-name">${esc(animal[nameKey] || animal.name_en || animal.name_it)}</div>
      <div class="detail-latin">${esc(animal.scientific_name || '')}</div>
      <div class="detail-meta">${conBadge}${taxTags}${iucnLink}</div>
    </div>
    <div class="detail-grid fade-in">
      ${card(L.description, animal[descKey], true)}
      ${card(L.distribution, animal.distribution)}
      ${card(L.dimensions, animal.dimensions)}
      ${card(L.habitat, animal.habitat)}
      ${card(L.more_info, animal[moreKey], true)}
      ${dykCard}
    </div>`;

      window.scrollTo(0, 0);
      goTo('detail');
    }

    // ── ADMIN ──────────────────────────────────────────────────
    function openAdminLogin() {
      if (isAdmin) { goTo('admin'); renderAdminTable(); return; }
      document.getElementById('admin-pwd').value = '';
      document.getElementById('login-err').style.display = 'none';
      document.getElementById('modal-login').classList.add('open');
      setTimeout(() => document.getElementById('admin-pwd').focus(), 100);
    }

    function doLogin() {
      if (document.getElementById('admin-pwd').value === ADMIN_PASSWORD) {
        isAdmin = true;
        closeModal('modal-login');
        goTo('admin');
        renderAdminTable();
      } else {
        document.getElementById('login-err').style.display = 'block';
      }
    }

    function logoutAdmin() { isAdmin = false; goTo('alpha'); }
    function closeModal(id) { document.getElementById(id).classList.remove('open'); }

    function renderAdminTable() {
      const search = document.getElementById('admin-search').value.toLowerCase();
      const nameKey = currentLang === 'it' ? 'name_it' : 'name_en';
      const filtered = [];
      for (let i = 0; i < ANIMALS.length; i++) {
        const a = ANIMALS[i];
        const textIt = (a.name_it || '').toLowerCase();
        const textEn = (a.name_en || '').toLowerCase();
        const textSci = (a.scientific_name || '').toLowerCase();
        const textClass = (a.class || '').toLowerCase();
        if (!search || textIt.indexOf(search) >= 0 || textEn.indexOf(search) >= 0 || textSci.indexOf(search) >= 0 || textClass.indexOf(search) >= 0) {
          const copy = Object.assign({}, a);
          copy._idx = i;
          filtered.push(copy);
        }
      }
      filtered.sort(function(a, b) {
        const left = a[nameKey] || a.name_it || a.name_en || '';
        const right = b[nameKey] || b.name_it || b.name_en || '';
        return left.localeCompare(right);
      });

      document.getElementById('admin-count').textContent = filtered.length + (currentLang === 'it' ? ' animali' : ' animals');
      document.getElementById('admin-stat-val').textContent = ANIMALS.length;

      const tbody = document.getElementById('admin-tbody');
      const empty = document.getElementById('admin-empty');
      if (!filtered.length) { tbody.innerHTML = ''; empty.style.display = 'block'; return; }
      empty.style.display = 'none';
      tbody.innerHTML = '';
      const editLabel = currentLang === 'it' ? 'Modifica' : 'Edit';
      filtered.forEach(a => {
        const tr = document.createElement('tr');
        const cc = conClass(a.status_code);
        tr.innerHTML = `
      <td style="font-weight:700">${esc(a.name_it || '—')}</td>
      <td style="color:var(--ink2)">${esc(a.name_en || '—')}</td>
      <td style="font-style:italic;color:var(--ink3);font-size:.8rem">${esc(a.scientific_name || '—')}</td>
      <td style="color:var(--ink3);font-size:.78rem">${esc(a.class || '—')}</td>
      <td><span class="con-badge ${cc}" style="font-size:.6rem">${esc(a.status_code || '—')}</span></td>
      <td><div class="tbl-acts">
        <button class="btn-edit-sm" onclick="openEditAnimal(${a._idx})">${editLabel}</button>
        <button class="btn-del-sm" onclick="confirmDelete(${a._idx})">✕</button>
      </div></td>`;
        tbody.appendChild(tr);
      });
    }

    const EDIT_FIELDS = ['name_it', 'name_en', 'scientific_name', 'class', 'order', 'family',
      'status_code', 'conservation_it', 'conservation_en', 'iucn_url', 'image_url',
      'description_it', 'description_en', 'distribution', 'habitat', 'dimensions',
      'more_info_it', 'more_info_en', 'trivia_it', 'trivia_en'];

    function openEditAnimal(idx) {
      const a = ANIMALS[idx];
      editingIndex = idx;
      const titlePrefix = currentLang === 'it' ? 'Modifica: ' : 'Edit: ';
      document.getElementById('edit-modal-title').textContent = titlePrefix + (a.name_it || a.name_en || '');
      document.getElementById('btn-delete-animal').style.display = 'inline-block';
      EDIT_FIELDS.forEach(f => {
        const el = document.getElementById('ef-' + f);
        if (el) el.value = a[f] || '';
      });
      document.getElementById('modal-edit').classList.add('open');
    }

    function openAddAnimal() {
      editingIndex = null;
      document.getElementById('edit-modal-title').textContent = currentLang === 'it' ? 'Aggiungi Animale' : 'Add Animal';
      document.getElementById('btn-delete-animal').style.display = 'none';
      EDIT_FIELDS.forEach(f => { const el = document.getElementById('ef-' + f); if (el) el.value = ''; });
      document.getElementById('modal-edit').classList.add('open');
    }

    function saveAnimal() {
      const a = {};
      EDIT_FIELDS.forEach(f => { const el = document.getElementById('ef-' + f); if (el) a[f] = el.value.trim(); });
      if (!a.name_it && !a.name_en) {
        alert(currentLang === 'it' ? 'Inserisci almeno un nome (IT o EN)' : 'Enter at least one name (IT or EN)');
        return;
      }
      if (editingIndex !== null) {
        ANIMALS[editingIndex] = Object.assign({}, ANIMALS[editingIndex], a);
      } else {
        a.id = Date.now();
        ANIMALS.push(a);
      }
      closeModal('modal-edit');
      renderAdminTable();
      renderAlphabet();
      showToast(currentLang === 'it' ? '✓ Salvato! Usa Export JSON per scaricare il file aggiornato.' : '✓ Saved! Use Export JSON to download the updated file.', 'ok', 5000);
    }

    function confirmDelete(idx) {
      const a = ANIMALS[idx];
      const name = a ? (a.name_it || a.name_en || 'questo animale') : 'questo animale';
      const deletePrompt = currentLang === 'it'
        ? `Eliminare "${name}"?`
        : `Delete "${name}"?`;
      if (confirm(deletePrompt)) {
        ANIMALS.splice(idx, 1);
        renderAdminTable();
        renderAlphabet();
        showToast(currentLang === 'it' ? '✓ Eliminato.' : '✓ Deleted.', 'ok');
      }
    }

    function deleteAnimal() {
      if (editingIndex === null) return;
      const a = ANIMALS[editingIndex];
      const name = a ? (a.name_it || a.name_en || (currentLang === 'it' ? 'questo animale' : 'this animal')) : (currentLang === 'it' ? 'questo animale' : 'this animal');
      const deletePrompt = currentLang === 'it'
        ? `Eliminare "${name}"?`
        : `Delete "${name}"?`;
      if (confirm(deletePrompt)) {
        ANIMALS.splice(editingIndex, 1);
        closeModal('modal-edit');
        renderAdminTable();
        renderAlphabet();
        showToast(currentLang === 'it' ? '✓ Eliminato.' : '✓ Deleted.', 'ok');
      }
    }

    function confirmClearAll() {
      const clearPrompt = currentLang === 'it'
        ? `Eliminare TUTTI i ${ANIMALS.length} animali? Azione irreversibile.`
        : `Delete ALL ${ANIMALS.length} animals? Irreversible action.`;
      if (confirm(clearPrompt)) {
        ANIMALS = [];
        renderAdminTable();
        renderAlphabet();
        showToast(currentLang === 'it' ? 'Database svuotato.' : 'Database cleared.', 'err');
      }
    }

    function exportJSON() {
      const json = JSON.stringify(ANIMALS, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'animals.json'; a.click();
      URL.revokeObjectURL(url);
      showToast(currentLang === 'it'
        ? '✓ Esportati ' + ANIMALS.length + ' animali.'
        : '✓ Exported ' + ANIMALS.length + ' animals.', 'ok');
    }

    function importJSON(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        try {
          const data = JSON.parse(e.target.result);
          if (!Array.isArray(data)) throw new Error(currentLang === 'it' ? 'Il JSON deve essere un array' : 'JSON must be an array');
          ANIMALS = data;
          renderAdminTable();
          renderAlphabet();
          showToast(currentLang === 'it'
            ? '✓ Importati ' + ANIMALS.length + ' animali da ' + file.name
            : '✓ Imported ' + ANIMALS.length + ' animals from ' + file.name, 'ok');
        } catch (err) {
          showToast(currentLang === 'it'
            ? '✗ Errore nel JSON: ' + err.message
            : '✗ JSON error: ' + err.message, 'err', 6000);
        }
      };
      reader.readAsText(file);
      event.target.value = '';
    }

    // ── TOAST ──────────────────────────────────────────────────
    let _toastTimer;
    function showToast(msg, type, dur) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.className = 'toast show' + (type ? ' ' + type : '');
      clearTimeout(_toastTimer);
      _toastTimer = setTimeout(() => t.classList.remove('show'), dur || 2800);
    }

    // Close modal on backdrop click
    document.querySelectorAll('.modal-overlay').forEach(ov => {
      ov.addEventListener('click', e => { if (e.target === ov) ov.classList.remove('open'); });
    });

    

    // ── START ──────────────────────────────────────────────────
    setupHiddenAdminAccess();
    loadData();