(() => {
  "use strict";

  // ---------- Stockage local ----------
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem("mb_" + key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try { localStorage.setItem("mb_" + key, JSON.stringify(value)); } catch (e) { /* ignoré */ }
    }
  };

  // ---------- Utilitaires ----------
  const $app = document.getElementById("app");

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));

  // ---------- Icônes (traits de 2 px, même famille partout) ----------
  const ICONS = {
    back: '<path d="m15 18-6-6 6-6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    grip: '<circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    doc: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>',
    pairs: '<rect width="8" height="8" x="2" y="2" rx="2"/><rect width="8" height="8" x="14" y="14" rx="2"/><path d="M14 4h4a2 2 0 0 1 2 2v4"/><path d="M10 20H6a2 2 0 0 1-2-2v-4"/>',
    list: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    sliders: '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>',
    contrast: '<circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor"/>',
    phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    spy: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
    vote: '<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    redo: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    timer: '<path d="M10 2h4"/><path d="m12 14 3-3"/><circle cx="12" cy="14" r="8"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    // Espion : chapeau et lunettes
    agent: '<path d="M2 11h20"/><path d="m5 11 1.6-6.4a1 1 0 0 1 1.3-.7L12 5l4.1-1.1a1 1 0 0 1 1.3.7L19 11"/><circle cx="6.5" cy="17" r="3"/><circle cx="17.5" cy="17" r="3"/><path d="M9.5 16.5a3.5 3.5 0 0 1 5 0"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    pencil: '<path d="M21.17 6.81a1 1 0 0 0-3.98-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    musicOff: '<path d="M9 18V9"/><path d="M13.2 4.3 21 3v10"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="m3 3 18 18"/>'
  };
  const ico = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  // Carte d'un rôle sans mot : emoji + « Tu es … », pour ne pas la prendre pour un mot à faire deviner
  const roleCard = (emoji, text) =>
    `<div class="secret white role"><span class="role-emoji" aria-hidden="true">${emoji}</span>${text}</div>`;
  // Le téléphone sait-il dessiner cet emoji ? Sinon il affiche un carré vide, sans couleur.
  const canDrawEmoji = (emoji) => {
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 32;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.textBaseline = "top";
      ctx.font = "28px sans-serif";
      ctx.fillText(emoji, 0, 0);
      const d = ctx.getImageData(0, 0, 32, 32).data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] && (d[i] !== d[i + 1] || d[i + 1] !== d[i + 2])) return true;
      }
    } catch (e) { /* ignoré */ }
    return false;
  };
  // 🥸 n'existe qu'à partir d'Android 11 et d'iOS 14.2 : sinon 🕶️
  let incognitoEmoji = null;
  const ROLE_CARDS = {
    incognito: () => roleCard(incognitoEmoji || (incognitoEmoji = canDrawEmoji("🥸") ? "🥸" : "🕶️"), tr("Tu es Incognito", "You are the Incognito", "Eres el Incógnito")),
    infiltre: () => roleCard("🕵️", tr("Tu es infiltré", "You are an infiltrator", "Eres un infiltrado")),
    espion: () => roleCard("🔎", tr("Tu es espion", "You are a spy", "Eres espía"))
  };

  // Grande pastille d'icône pour les écrans de transition
  const heroIcon = (name, tone = "") => `<div class="hero-icon ${tone}">${ico(name)}</div>`;

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Lettres et chiffres de tous les alphabets (prénoms en cyrillique, chinois, arabe…) ;
  // les très anciens téléphones ne connaissent pas \p{L} : on garde alors a-z et 0-9
  let NOT_ALNUM = /[^a-z0-9]/g;
  try { NOT_ALNUM = new RegExp("[^\\p{L}\\p{N}]", "gu"); } catch (e) { /* ignoré */ }
  const normalize = (s) => {
    const text = String(s).trim().toLowerCase();
    const plain = text.normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/œ/g, "oe").replace(NOT_ALNUM, "");
    // Rien que des symboles ou des emojis : on compare le texte tel quel
    return plain || text;
  };

  const vibrate = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* ignoré */ } };

  // Distance entre deux mots (nombre de lettres à changer)
  const distance = (a, b) => {
    const d = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let prev = d[0];
      d[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = d[j];
        d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return d[b.length];
  };

  // Accepte les accents oubliés, le pluriel et une petite faute de frappe
  const isGoodGuess = (guess, word) => {
    const stem = (w) => normalize(w).replace(/[sx]$/, "");
    const g = stem(guess);
    const w = stem(word);
    return g === w || (w.length >= 5 && distance(g, w) <= 1);
  };

  // ---------- Fenêtres de l'appli (à la place des fenêtres système) ----------
  const $modal = document.getElementById("modal");
  let modalResolve = null;

  // text est du HTML : les appelants échappent ce qui vient des joueurs
  // line : champ sur une seule ligne (prénom), validé par la touche Entrée
  const modal = ({ title, text = "", body = "", ok = "OK", cancel = null, input = null, line = false, danger = false, quiet = false }) =>
    new Promise((resolve) => {
      modalResolve = resolve;
      $modal.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-text">
            ${title ? `<h2 id="modal-title">${esc(title)}</h2>` : ""}
            ${text ? `<p id="modal-text">${text}</p>` : ""}
            ${body}
            ${input === null ? "" : line
              ? `<input class="modal-input line" value="${esc(input)}" maxlength="20" autocomplete="off" enterkeyhint="done" />`
              : `<textarea class="modal-input" rows="3">${esc(input)}</textarea>`}
            <div class="modal-actions">
              ${cancel ? `<button class="btn ghost" data-modal="cancel">${esc(cancel)}</button>` : ""}
              <button class="btn ${danger ? "danger-fill" : quiet ? "ghost" : "primary"}" data-modal="ok">${esc(ok)}</button>
            </div>
          </div>
        </div>`;
      $modal.hidden = false;
      const field = $modal.querySelector(".modal-input");
      if (field) { field.focus(); field.select(); }
      else $modal.querySelector('[data-modal="ok"]').focus();
    });

  // choice : valeur d'un bouton [data-choice] (fenêtre à choix) ; sinon OK / Annuler
  const closeModal = (ok, choice) => {
    const field = $modal.querySelector(".modal-input");
    const value = choice !== undefined ? choice : ok ? (field ? field.value : true) : (field ? null : false);
    $modal.hidden = true;
    $modal.innerHTML = "";
    const resolve = modalResolve;
    modalResolve = null;
    if (resolve) resolve(value);
  };

  $modal.addEventListener("click", (e) => {
    const l = e.target.closest("[data-pick-lang]");
    if (l) {
      settings.lang = l.dataset.pickLang;
      saveSettings();
      applyLang();
      closeModal(true);
      render();
      return;
    }
    const c = e.target.closest("[data-choice]");
    if (c) { closeModal(true, c.dataset.choice); return; }
    const b = e.target.closest("[data-modal]");
    if (b) sfx("tap");
    if (b) closeModal(b.dataset.modal === "ok");
    else if (e.target.classList.contains("modal-backdrop")) closeModal(false);
  });

  // Échap ferme la fenêtre ; Tab reste à l'intérieur
  document.addEventListener("keydown", (e) => {
    if ($modal.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeModal(false); }
    if (e.key === "Enter" && e.target.matches && e.target.matches("input.modal-input")) { e.preventDefault(); closeModal(true); }
    if (e.key === "Tab") {
      const items = [...$modal.querySelectorAll("button, textarea, input")];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  const notify = (title, text = "") => modal({ title, text });
  const ask = (title, text, ok, opts = {}) => modal(Object.assign({ title, text, ok, cancel: tr("Annuler", "Cancel", "Cancelar") }, opts));

  // ---------- Langue ----------
  // Textes : tr("texte français", "English text", "texto en español")
  // settings.lang vaut "auto" (langue du téléphone) ou un code de LANGS.
  const LANGS = { fr: "Français", en: "English", es: "Español" };
  // Langue du téléphone si elle est disponible, sinon l'anglais
  const phoneLang = () => {
    const codes = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"])
      .map((l) => String(l).slice(0, 2).toLowerCase());
    return codes.find((c) => LANGS[c]) || "en";
  };
  let lang = "fr";
  const tr = (fr, en, es) => (lang === "en" ? en : lang === "es" ? (es === undefined ? en : es) : fr);
  // Contenu du jeu dans la langue choisie : WORD_PAIRS, WORD_PAIRS_EN, WORD_PAIRS_ES…
  const content = (name) => window[lang === "fr" ? name : name + "_" + lang.toUpperCase()];
  const applyLang = () => {
    if (settings.lang !== "auto" && !LANGS[settings.lang]) settings.lang = "auto";
    lang = settings.lang === "auto" ? phoneLang() : settings.lang;
    document.documentElement.lang = lang;
  };

  // ---------- Thèmes ----------
  // name et desc : [français, anglais, espagnol]
  const THEMES = {
    systeme: { name: ["Système", "System", "Sistema"], desc: ["Suit le mode clair ou sombre du téléphone", "Follows your phone's light or dark mode", "Sigue el modo claro u oscuro del teléfono"], auto: true },
    minuit: { name: ["Minuit", "Midnight", "Medianoche"], desc: ["Sombre, touches dorées", "Dark, golden touches", "Oscuro, toques dorados"], bg: "#101217", light: false },
    graphite: { name: ["Graphite", "Graphite", "Grafito"], desc: ["Noir profond, bleu iOS", "Deep black, iOS blue", "Negro intenso, azul iOS"], bg: "#000000", light: false },
    clair: { name: ["Clair", "Light", "Claro"], desc: ["Blanc et bleu, très lisible", "White and blue, very readable", "Blanco y azul, muy legible"], bg: "#f2f2f7", light: true },
    papier: { name: ["Papier", "Paper", "Papel"], desc: ["Carnet de détective", "Detective's notebook", "Cuaderno de detective"], bg: "#f3ede2", light: true },
    sable: { name: ["Sable", "Sand", "Arena"], desc: ["Beige chaud, terracotta", "Warm beige, terracotta", "Beige cálido, terracota"], bg: "#faf6f0", light: true },
    menthe: { name: ["Menthe", "Mint", "Menta"], desc: ["Clair, vert d'eau", "Light, sea green", "Claro, verde agua"], bg: "#f1f8f6", light: true },
    ocean: { name: ["Océan", "Ocean", "Océano"], desc: ["Bleu profond, turquoise", "Deep blue, turquoise", "Azul profundo, turquesa"], bg: "#0a1c2b", light: false },
    foret: { name: ["Forêt", "Forest", "Bosque"], desc: ["Vert sapin, moutarde", "Fir green, mustard", "Verde abeto, mostaza"], bg: "#0f1e18", light: false },
    aurore: { name: ["Aurore", "Aurora", "Aurora"], desc: ["Violet nuit, rose", "Night purple, pink", "Violeta noche, rosa"], bg: "#15111f", light: false },
    neon: { name: ["Néon", "Neon", "Neón"], desc: ["Noir et vert fluo", "Black and neon green", "Negro y verde flúor"], bg: "#0b0f0c", light: false },
    bonbon: { name: ["Bonbon", "Candy", "Caramelo"], desc: ["Pastel, violet et corail", "Pastel, purple and coral", "Pastel, violeta y coral"], bg: "#fbf6ff", light: true }
  };
  const themeText = (t, field) => tr(...t[field]);

  // Choix rapide de la langue (bouton globe de l'accueil, Paramètres).
  // Le titre est dans toutes les langues pour qu'on le trouve toujours.
  const LANG_TITLE = "Langue · Language · Idioma";
  const AUTO_LABEL = () => tr("Langue du téléphone", "Phone language", "Idioma del teléfono");
  const langName = () => (settings.lang === "auto" ? `${AUTO_LABEL()} (${LANGS[lang]})` : LANGS[lang]);
  const pickLang = () => {
    const option = (key, label, sub = "") => `
      <button class="lang-option ${settings.lang === key ? "selected" : ""}" data-pick-lang="${key}" role="radio" aria-checked="${settings.lang === key}" ${key !== "auto" ? `lang="${key}"` : ""}>
        <span class="grow">${label}${sub ? `<small>${sub}</small>` : ""}</span>
        ${settings.lang === key ? ico("check") : ""}
      </button>`;
    return modal({
      title: LANG_TITLE,
      body: `<div class="lang-list" role="radiogroup" aria-label="${LANG_TITLE}">
        ${option("auto", AUTO_LABEL(), LANGS[phoneLang()])}
        ${Object.entries(LANGS).map(([key, name]) => option(key, name)).join("")}
      </div>`,
      ok: tr("Fermer", "Close", "Cerrar")
    });
  };

  // Le thème « Système » prend Clair ou Minuit selon le réglage du téléphone
  const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const resolvedTheme = (key) => (THEMES[key] && THEMES[key].auto ? (darkQuery && darkQuery.matches ? "minuit" : "clair") : key);

  const applyTheme = () => {
    if (!THEMES[settings.theme]) settings.theme = "clair";
    const key = resolvedTheme(settings.theme);
    const t = THEMES[key];
    document.documentElement.dataset.theme = key;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t.bg;
    try { window.AndroidBridge && window.AndroidBridge.setBars(t.bg, t.light); } catch (e) { /* ignoré */ }
  };
  if (darkQuery) {
    const onChange = () => { if (THEMES[settings.theme].auto) applyTheme(); };
    if (darkQuery.addEventListener) darkQuery.addEventListener("change", onChange);
    else if (darkQuery.addListener) darkQuery.addListener(onChange);
  }

  // ---------- Données ----------
  let players = store.get("players", []);  // joueurs de la partie, dans l'ordre
  let roster = store.get("roster", null);    // tous les prénoms déjà saisis
  if (!Array.isArray(roster)) roster = players.slice();
  let scores = store.get("scores", {});
  // Statistiques : { prénom: { rôle: [parties, victoires] } }
  let stats = store.get("stats", {});
  let customPairs = store.get("customPairs", []);      // [[a, b], ...]
  let disabledPairs = new Set(store.get("disabledPairs", [])); // paires décochées
  const openCats = new Set();
  let settings = Object.assign({
    undercovers: 1,
    whites: 0,
    category: "all",
    excludedCats: null, // catégories décochées pour Couverture
    noMission: 1,
    timer: 3,
    ucTimer: 0, // chrono par tour de Couverture, en minutes (0 : sans)
    fairLevel: "balanced", // répartition des rôles spéciaux : voir FAIR_LEVELS
    noRepeat: false, // jamais le même joueur deux parties de suite
    infiltres: 1,
    mimeTime: 15,
    mistakes: 0,
    iUndercover: false,
    theme: "clair",
    lang: "auto",
    music: true, // musique des menus
    sfx: true, // effets sonores
    // Rôles automatiques selon le nombre de joueurs, pour chaque jeu
    autoUc: true,
    autoI: true,
    autoM: true
  }, store.get("settings", {}));
  // L'ancienne option « Rôles répartis équitablement » désactivée = hasard pur
  if (settings.fairRoles === false) settings.fairLevel = "random";
  delete settings.fairRoles;
  // Les versions précédentes enregistraient la langue sans qu'on l'ait choisie :
  // on repasse une fois en « langue du téléphone »
  if (!settings.langAuto) {
    settings.lang = "auto";
    settings.langAuto = true;
  }

  // Minuit était le thème par défaut : les téléphones qui l'avaient passent une fois en Clair
  if (!settings.lightDefault) {
    if (settings.theme === "minuit") settings.theme = "clair";
    settings.lightDefault = true;
  }

  // Identifiant de la catégorie des mots perso (affichée « Mes mots » ou « My words »)
  const CUSTOM_CAT = "Mes mots";
  const catLabel = (c) => (c === CUSTOM_CAT ? tr("Mes mots", "My words", "Mis palabras") : c);
  const wordPairs = () => content("WORD_PAIRS") || {};

  const allCategories = () => {
    const cats = Object.keys(wordPairs());
    if (customPairs.length) cats.unshift(CUSTOM_CAT);
    return cats;
  };

  const pairId = (p) => normalize(p[0]) + "|" + normalize(p[1]);
  const isActive = (p) => !disabledPairs.has(pairId(p));
  const saveDisabled = () => store.set("disabledPairs", [...disabledPairs]);

  // Toutes les paires d'une catégorie, cochées ou non
  const categoryPairs = (category) => {
    if (category === CUSTOM_CAT) return customPairs.slice();
    return (wordPairs()[category] || []).slice();
  };

  // Catégories choisies pour la partie : toutes sauf celles décochées,
  // pour que les nouvelles catégories soient incluses d'office
  if (!Array.isArray(settings.excludedCats)) {
    // Reprend l'ancien choix d'une seule catégorie
    settings.excludedCats = settings.category && settings.category !== "all"
      ? Object.keys(window.WORD_PAIRS || {}).concat(CUSTOM_CAT).filter((c) => c !== settings.category)
      : [];
  }
  const isCatOn = (c) => !settings.excludedCats.includes(c);
  const chosenCats = () => allCategories().filter(isCatOn);
  const chosenPairs = () => chosenCats().reduce((a, c) => a.concat(pairsFor(c)), []);

  // Paires jouables (cochées) pour une catégorie ou « all »
  const pairsFor = (category) => {
    const cats = category === "all" ? allCategories() : [category];
    let all = [];
    cats.forEach((c) => { all = all.concat(categoryPairs(c)); });
    return all.filter(isActive);
  };

  // Listes à cocher : mimes (Infiltration) et missions secrètes (Missions)
  const LISTS = {
    mimes: {
      get title() { return tr("Mimes", "Mimes", "Mímicas"); },
      builtIn: () => content("MIMES") || [],
      customKey: "customMimes",
      disabledKey: "disabledMimes",
      get placeholder() { return tr("Ex : Regarde au loin avec une longue-vue", "E.g. Look into the distance with a telescope", "Ej.: Mira a lo lejos con un catalejo"); }
    },
    mimePairs: {
      get title() { return tr("Paires de mimes", "Mime pairs", "Parejas de mímicas"); },
      pair: true,
      builtIn: () => content("MIME_PAIRS") || [],
      customKey: "customMimePairs",
      disabledKey: "disabledMimePairs",
      get placeholder() {
        return [tr("Ex : Joue de la guitare", "E.g. Play the guitar", "Ej.: Toca la guitarra"), tr("Ex : Joue du violon", "E.g. Play the violin", "Ej.: Toca el violín")];
      }
    },
    rules: {
      get title() { return tr("Missions secrètes", "Secret missions", "Misiones secretas"); },
      builtIn: () => content("MISSIONS") || [],
      customKey: "customMissions",
      disabledKey: "disabledRules",
      get placeholder() { return tr("Ex : Garde tes mains sur la table quand tu parles", "E.g. Keep your hands on the table when you speak", "Ej.: Mantén las manos sobre la mesa cuando hables"); }
    }
  };
  const lists = {};
  Object.keys(LISTS).forEach((k) => {
    lists[k] = { custom: store.get(LISTS[k].customKey, []), disabled: new Set(store.get(LISTS[k].disabledKey, [])) };
  });
  const saveList = (k) => {
    store.set(LISTS[k].customKey, lists[k].custom);
    store.set(LISTS[k].disabledKey, [...lists[k].disabled]);
  };
  // Un élément est un texte, ou une paire [a, b] pour les paires de mimes
  const itemId = (t) => (Array.isArray(t) ? normalize(t[0]) + "|" + normalize(t[1]) : normalize(t));
  const itemLabel = (t) => (Array.isArray(t) ? `${esc(t[0])} <span class="muted">/</span> ${esc(t[1])}` : esc(t));
  const listItems = (k) => lists[k].custom.concat(LISTS[k].builtIn());
  const activeItems = (k) => listItems(k).filter((t) => !lists[k].disabled.has(itemId(t)));

  // Mode normal d'Infiltrés : les mimes simples + chaque mime des paires cochées
  const singleMimes = (all = false) => {
    const pairs = all ? listItems("mimePairs") : activeItems("mimePairs");
    const seen = new Set();
    return (all ? listItems("mimes") : activeItems("mimes")).concat(...pairs).filter((t) => {
      const id = itemId(t);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  };

  // ---------- Compteur de tirages ----------
  // Nombre de fois où chaque mot / mime / règle est sorti sur ce téléphone
  let drawCounts = store.get("drawCounts", {}); // { words: { id: n }, mimes: {...}, ... }
  const counters = () => [
    ["words", tr("Mots (Couverture)", "Words (Cover)", "Palabras (Tapadera)")],
    ["mimes", tr("Mimes (Infiltration)", "Mimes (Infiltration)", "Mímicas (Infiltración)")],
    ["mimePairs", tr("Paires de mimes (mode agent double)", "Mime pairs (double agent mode)", "Parejas de mímicas (modo agente doble)")],
    ["rules", tr("Missions secrètes (Missions)", "Secret missions (Missions)", "Misiones secretas (Misiones)")]
  ];
  const drawCount = (kind, id) => (drawCounts[kind] || {})[id] || 0;
  const drawBadge = (kind, id) => {
    const n = drawCount(kind, id);
    return n ? ` <span class="drawn">×${n}</span>` : "";
  };

  // Tire au sort parmi les éléments les moins sortis, puis compte le tirage
  const pickLeastDrawn = (list, kind, toId) => {
    const min = Math.min(...list.map((x) => drawCount(kind, toId(x))));
    const chosen = pick(list.filter((x) => drawCount(kind, toId(x)) === min));
    drawCounts[kind] = drawCounts[kind] || {};
    drawCounts[kind][toId(chosen)] = min + 1;
    store.set("drawCounts", drawCounts);
    return chosen;
  };

  // Tous les identifiants d'un compteur (cochés ou non)
  const counterIds = (kind) => {
    if (kind === "words") return allCategories().reduce((a, c) => a.concat(categoryPairs(c).map(pairId)), []);
    if (kind === "mimes") return singleMimes(true).map(itemId);
    return listItems(kind).map(itemId);
  };

  const saveSettings = () => store.set("settings", settings);
  const savePlayers = () => { store.set("players", players); store.set("roster", roster); };
  const inGame = (name) => players.some((p) => normalize(p) === normalize(name));
  const saveScores = () => store.set("scores", scores);
  // Une nouvelle partie commence quand on lance depuis l'écran de réglages ;
  // « Nouvelle manche » (fin de manche) continue la partie et ses scores
  const startRound = () => {
    if (/Setup$/.test(screen)) session = {};
    sheetOpen = false;
  };
  const samePlayer = (a, b) => normalize(a) === normalize(b);

  // Les prénoms rejoignent la liste des joueurs (roster) seulement au lancement
  // d'une partie : une faute de frappe corrigée avant ne reste pas en mémoire.
  // rosterView : la liste enregistrée, puis les joueurs pas encore enregistrés.
  const rosterView = () => roster.concat(players.filter((p) => !roster.some((r) => samePlayer(r, p))));
  const isSaved = (name) => roster.some((r) => samePlayer(r, name));
  // « Joueur 3 », « Player 3 », « Jugador 3 » : jamais enregistrés
  const isQuickName = (name) => /^(joueur|player|jugador) \d{1,3}$/i.test(String(name).trim());
  const commitPlayers = () => {
    players.forEach((p) => { if (!isSaved(p) && !isQuickName(p)) roster.push(p); });
    savePlayers();
  };

  // Renomme un joueur partout : partie, liste, scores, statistiques et répartition des rôles
  const renameKey = (obj, a, b) => {
    if (obj && Object.prototype.hasOwnProperty.call(obj, a) && !Object.prototype.hasOwnProperty.call(obj, b)) {
      obj[b] = obj[a];
      delete obj[a];
    }
  };
  const renamePlayer = async (oldName) => {
    const value = await modal({
      title: tr("Modifier le prénom", "Edit the name", "Cambiar el nombre"),
      input: oldName,
      line: true,
      ok: tr("Enregistrer", "Save", "Guardar"),
      cancel: tr("Annuler", "Cancel", "Cancelar")
    });
    if (value === null || value === false) return;
    const name = String(value).replace(/\s+/g, " ").trim().slice(0, 20);
    if (!name || name === oldName) return;
    const taken = (msg) => notify(tr("Prénom déjà pris", "Name already taken", "Nombre ya usado"), msg);
    if (!samePlayer(name, oldName) && players.some((p) => samePlayer(p, name))) {
      taken(tr("Un autre joueur de la partie a déjà ce prénom. Ajoute une initiale pour les différencier.",
        "Another player in the game already has this name. Add an initial to tell them apart.",
        "Otro jugador de la partida ya tiene este nombre. Añade una inicial para distinguirlos."));
      return;
    }
    const known = roster.find((r) => samePlayer(r, name) && !samePlayer(r, oldName));
    if (known && isSaved(oldName)) {
      taken(tr(`« ${esc(known)} » est déjà dans la liste des joueurs.`, `“${esc(known)}” is already in the player list.`, `«${esc(known)}» ya está en la lista de jugadores.`));
      return;
    }
    // Faute de frappe sur un nouveau joueur : on reprend l'orthographe de la liste
    const final = known || name;
    players = players.map((p) => (samePlayer(p, oldName) ? final : p));
    const i = roster.findIndex((r) => samePlayer(r, oldName));
    if (i >= 0) {
      roster[i] = final;
      renameKey(scores, oldName, final);
      renameKey(stats, oldName, final);
      Object.keys(fairness).forEach((k) => {
        const v = fairness[k];
        if (Array.isArray(v)) fairness[k] = v.map((x) => (x === oldName ? final : x));
        else renameKey(v, oldName, final);
      });
      saveScores();
      store.set("stats", stats);
      store.set("fairness", fairness);
    }
    savePlayers();
    sfx("pop");
    render();
  };

  // ---------- Pastille d'un joueur : sa couleur et son initiale ----------
  const AVATAR_COLORS = ["#1d4ed8", "#c2410c", "#15803d", "#a21caf", "#b91c1c", "#0f766e",
    "#6d28d9", "#b45309", "#0369a1", "#be185d", "#4d7c0f", "#475569"];
  const avatar = (name, size = "") => {
    let i = rosterView().findIndex((r) => samePlayer(r, name));
    if (i < 0) i = Array.from(normalize(name)).reduce((h, c) => (h * 31 + c.codePointAt(0)) % 997, 7);
    // « Joueur 3 » affiche son numéro plutôt que « J »
    const num = /(\d{1,2})$/.exec(String(name).trim());
    const letter = num ? num[1] : (Array.from(String(name).trim())[0] || "?").toUpperCase();
    return `<span class="avatar ${size}" style="--c:${AVATAR_COLORS[i % AVATAR_COLORS.length]}" aria-hidden="true">${esc(letter)}</span>`;
  };

  // ---------- Rôles automatiques ----------
  // 1 rôle spécial jusqu'à 5 joueurs, 2 de 6 à 8, 3 à partir de 9
  const autoCount = (n) => Math.max(1, Math.min(n >= 9 ? 3 : n >= 6 ? 2 : 1, Math.floor((n - 1) / 2)));
  const applyAuto = () => {
    const c = autoCount(players.length);
    // Couverture : un Incognito dès qu'il y a deux imposteurs
    if (settings.autoUc) { settings.whites = c >= 2 ? 1 : 0; settings.undercovers = c - settings.whites; }
    if (settings.autoI) settings.infiltres = c;
    if (settings.autoM) settings.noMission = c;
  };

  // ---------- Répartition équitable des rôles ----------
  // Pour chaque jeu, chaque joueur a un « retard » : le nombre de fois où il
  // aurait dû avoir un rôle spécial (imposteur, infiltré, espion) moins le
  // nombre de fois où il l'a eu. Plus le retard est grand, plus il a de
  // chances d'être tiré. Le tirage reste aléatoire : on ne peut pas deviner
  // qui sera imposteur, mais personne ne l'est tout le temps.
  // Les niveaux règlent la force du rattrapage (k) et l'attente maximale
  // garantie (mult × l'attente moyenne) ; « hasard pur » n'en a aucune.
  const FAIR_LEVELS = {
    random: { k: 0, mult: 0 },
    light: { k: 1, mult: 3 },
    balanced: { k: 2, mult: 2 },
    strict: { k: 3, mult: 1.5 }
  };
  const fairLevel = () => FAIR_LEVELS[settings.fairLevel] || FAIR_LEVELS.balanced;
  // Attente maximale garantie, en parties (Infinity : aucune)
  const maxWait = (level, nPlayers, n) => (level.mult ? Math.round((level.mult * nPlayers) / n) : Infinity);
  let fairness = store.get("fairness", {}); // { uc: { prénom: retard }, ucSince: { prénom: parties sans rôle }, ucLast: [prénoms], ... }
  const pickSpecial = (kind, n) => {
    const level = fairLevel();
    const debts = fairness[kind] = fairness[kind] || {};
    const since = fairness[kind + "Since"] = fairness[kind + "Since"] || {};
    const last = new Set(settings.noRepeat ? fairness[kind + "Last"] || [] : []);
    const debt = (name) => debts[name] || 0;
    const wait = (name) => since[name] || 0;
    const chosen = new Set();
    const limit = maxWait(level, players.length, n);
    players.map((name, i) => i)
      .filter((i) => wait(players[i]) + 1 >= limit)
      .sort((a, b) => wait(players[b]) - wait(players[a]))
      .slice(0, n)
      .forEach((i) => chosen.add(i));
    let pool = players.map((name, i) => ({ i, w: Math.exp(level.k * debt(name)) }))
      .filter((p) => !chosen.has(p.i));
    // « Jamais deux fois de suite » : on écarte les derniers tirés s'il reste assez de monde
    const fresh = pool.filter((p) => !last.has(players[p.i]));
    if (fresh.length >= n - chosen.size) pool = fresh;
    while (chosen.size < n && pool.length) {
      let r = Math.random() * pool.reduce((s, p) => s + p.w, 0);
      const j = Math.max(0, pool.findIndex((p) => (r -= p.w) <= 0));
      chosen.add(pool[j].i);
      pool.splice(j, 1);
    }
    // Mise à jour des retards, bornés pour qu'un ancien déséquilibre s'efface
    players.forEach((name, i) => {
      const v = debt(name) + n / players.length - (chosen.has(i) ? 1 : 0);
      debts[name] = Math.max(-2, Math.min(4, Math.round(v * 100) / 100));
      since[name] = chosen.has(i) ? 0 : wait(name) + 1;
    });
    fairness[kind + "Last"] = [...chosen].map((i) => players[i]);

    store.set("fairness", fairness);
    return chosen;
  };

  // Noms des jeux
  const INFILTRATION = () => tr("Infiltration", "Infiltration", "Infiltración");
  const MISSIONS = () => tr("Missions", "Missions", "Misiones");
  const VOTE = () => tr("Vote", "Vote", "Votación");

  // Rôles suivis par les statistiques, par jeu
  const STAT_GAMES = () => [
    [tr("Couverture", "Cover", "Tapadera"), [
      ["uc-civil", AGENT()],
      ["uc-undercover", tr("Agent double", "Double agent", "Agente doble")],
      ["uc-white", "Incognito"]]],
    [INFILTRATION(), [
      ["i-agent", AGENT()],
      ["i-infiltre", tr("Infiltré", "Infiltrator", "Infiltrado")]]],
    [MISSIONS(), [
      ["m-initie", tr("Initié", "Insider", "Iniciado")],
      ["m-espion", tr("Espion", "Spy", "Espía")]]]
  ];
  // entries : [[prénom, rôle, gagné], ...]
  const recordStats = (entries) => {
    entries.forEach(([name, role, won]) => {
      const s = stats[name] = stats[name] || {};
      const r = s[role] = s[role] || [0, 0];
      r[0]++;
      if (won) r[1]++;
    });
    store.set("stats", stats);
  };

  // Scores de la partie en cours (depuis la première manche), en plus des scores de toujours
  let session = {};
  const addScore = (name, pts) => {
    session[name] = (session[name] || 0) + pts;
    scores[name] = (scores[name] || 0) + pts;
    saveScores();
  };

  // ---------- Routeur très simple ----------
  let screen = "home";
  let game = null;   // partie Couverture en cours
  let igame = null;  // partie Infiltration en cours
  let mgame = null;  // partie Missions en cours
  let listKind = "mimes";
  let listBack = "home";
  let wordListBack = "words";
  // Fenêtre « Changer les réglages » des écrans de fin de manche
  let sheetOpen = false;
  let sheetAnim = false;
  let rosterBack = "home";
  let supportBack = "home";
  let catsOpen = false; // catégories de mots dépliées dans les réglages de Couverture
  let playersOpen = false; // liste des joueurs dépliée dans les réglages d'un jeu

  // Minuteries de l'écran affiché, arrêtées à chaque changement d'écran
  let timers = [];
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  // Écrans de fin de manche : ils font encore partie de la partie (scores, nouvelle manche)
  const END_SCREENS = ["ucEnd", "iEnd", "mEnd"];
  const IN_GAME = ["ucPass", "ucPlay", "ucPeek", "ucPeekShow", "ucVote", "ucEliminated",
    "iPass", "iReady", "iAction", "iVote", "iEliminated", "mPass", "mReady", "mPlay"].concat(END_SCREENS);

  // Garde l'écran allumé pendant une partie (chrono, attente du bip…)
  let wakeLock = null;
  let keepOn = false;
  const keepAwake = (on) => {
    if (on === keepOn && (!on || wakeLock || window.AndroidBridge)) return;
    keepOn = on;
    try {
      if (window.AndroidBridge && window.AndroidBridge.keepAwake) { window.AndroidBridge.keepAwake(on); return; }
    } catch (e) { /* ignoré */ }
    if (on && navigator.wakeLock) {
      navigator.wakeLock.request("screen").then((l) => {
        wakeLock = l;
        l.addEventListener("release", () => { if (wakeLock === l) wakeLock = null; });
        if (!keepOn) l.release();
      }).catch(() => { /* refusé (économie d'énergie…) */ });
    } else if (!on && wakeLock) {
      wakeLock.release().catch(() => {});
      wakeLock = null;
    }
  };
  // Le navigateur relâche le verrou quand l'appli passe en arrière-plan
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && keepOn && !wakeLock && !window.AndroidBridge) {
      keepOn = false;
      keepAwake(true);
    }
  });

  const go = async (name) => {
    if (name === "home" && IN_GAME.includes(screen)) {
      const atEnd = END_SCREENS.includes(screen);
      const sure = await ask(tr("Quitter la partie ?", "Quit the game?", "¿Salir de la partida?"),
        atEnd ? tr("Les scores de cette partie seront remis à zéro.", "This game's scores will be reset.", "Los puntos de esta partida se pondrán a cero.")
          : tr("La partie en cours sera perdue.", "The current game will be lost.", "Se perderá la partida en curso."),
        tr("Quitter", "Quit", "Salir"), { danger: true });
      if (!sure) return;
      sheetOpen = false;
    }
    if (name === "ucSetup" && screen !== "ucSetup") catsOpen = false;
    if (/Setup$/.test(name) && screen !== name) playersOpen = false;
    if (name === "support" && screen !== "support") supportBack = screen;

    screen = name;
    clearTimers();
    render();
    window.scrollTo(0, 0);
  };

  const header = (title, back = "home") => `
    <header class="bar">
      <button class="icon-btn back" data-go="${back}" aria-label="${tr("Retour", "Back", "Volver")}">${ico("back")}</button>
      <h1>${esc(title)}</h1>
      <span class="bar-spacer"></span>
    </header>`;

  // ============================================================
  //  ÉCRANS
  // ============================================================
  const screens = {};

  // ---------- Accueil ----------
  // Ligne de liste groupée : pastille d'icône, libellé, valeur, chevron
  const rowLink = (icon, label, attrs, value = "") => `
    <button class="row-link" ${attrs}>
      <span class="tile-ico sm neutral">${ico(icon)}</span>
      <span class="grow">${label}</span>
      ${value ? `<span class="value">${value}</span>` : ""}
      <span class="chev">${ico("chevron")}</span>
    </button>`;

  // Carte d'un jeu, à sa couleur ; chaque jeu a sa petite animation d'icône (voir style.css)
  const gameCard = (i, icon, tone, title, desc, attrs) => `
      <button class="card-btn game ${tone}" style="--i:${i}" ${attrs}>
        <span class="tile-ico anim-${icon}">${ico(icon)}</span>
        <span class="grow"><strong>${title}</strong><small>${desc}</small>
          <span class="pill">${ico("users")} ${tr("3 joueurs et plus", "3+ players", "3 jugadores o más")}</span></span>
        <span class="chev">${ico("chevron")}</span>
      </button>`;

  // Accueil : les trois jeux et le bouton de don ; tout le reste est dans Paramètres
  screens.home = () => `
    <div class="home">
      <div class="home-tools">
        <button class="icon-btn ${settings.music ? "" : "off"}" data-action="toggle-music" aria-pressed="${settings.music}" aria-label="${MUSIC_LABEL()}">${ico(settings.music ? "music" : "musicOff")}</button>
        <button class="icon-btn" data-action="pick-lang" aria-label="${LANG_TITLE}">${ico("globe")}<span class="lang-code">${lang.toUpperCase()}</span></button>
        <button class="icon-btn" data-go="settings" aria-label="${tr("Paramètres", "Settings", "Ajustes")}">${ico("settings")}</button>
      </div>
      <div class="brand">
        <div class="logo" aria-hidden="true">?</div>
        <h1 class="title" aria-label="Incognito"><span class="bang" aria-hidden="true">!</span><span aria-hidden="true">ncognito</span></h1>
        <p class="subtitle">${tr("Jeux d'imposteurs", "Impostor games", "Juegos de impostores")}</p>
      </div>

      ${gameCard(0, "chat", "", tr("Couverture", "Cover", "Tapadera"),
        tr("Agents, Agent double et l'Incognito", "Agents, Double agent and the Incognito", "Agentes, Agente doble y el Incógnito"), 'data-action="start-uc"')}
      ${gameCard(1, "zap", "civil", INFILTRATION(),
        tr("Tout le monde mime au bip… sauf les infiltrés", "Everyone mimes at the beep… except the infiltrators", "Todos hacen la mímica al pitido… menos los infiltrados"), 'data-go="iSetup"')}
      ${gameCard(2, "doc", "mission", MISSIONS(),
        tr("Les espions doivent deviner la mission secrète", "The spies must guess the secret mission", "Los espías deben adivinar la misión secreta"), 'data-go="mSetup"')}

      ${donateUrl() ? `
        <button class="support-btn" data-go="support">
          <span class="beat">${ico("heart")}</span> ${tr("Soutenir l'appli", "Support the app", "Apoya la app")}
        </button>` : ""}
    </div>`;

  // ---------- Joueurs ----------
  // Repliée dès qu'il y a assez de joueurs : le bouton de lancement reste sous les yeux
  const QUICK = () => tr("Joueur", "Player", "Jugador");
  const quickName = () => {
    let k = players.length + 1;
    while (inGame(`${QUICK()} ${k}`)) k++;
    return `${QUICK()} ${k}`;
  };
  const playersBlock = () => {
    const n = players.length;
    playersOpen = n < 3 || playersOpen;
    return `
    <details class="panel fold" data-fold="players" ${playersOpen ? "open" : ""}>
      <summary>
        <span class="grow">
          <span class="fold-title">${tr("Joueurs de la partie", "Players", "Jugadores")} <span class="count">${n}</span></span>
        </span>
        <span class="fold-edit">${tr("Modifier", "Edit", "Cambiar")}</span>
        <span class="chev">${ico("chevron")}</span>
        <span class="fold-sum">
          <span class="avatar-stack">${players.slice(0, 8).map((p) => avatar(p, "sm")).join("")}</span>
          <span class="fold-names">${players.map(esc).join(", ")}</span>
        </span>
      </summary>
      <div class="fold-body">
      ${addPlayerForm()}
      <div class="row ${roster.length ? "two" : ""}">
        <button class="btn ghost" data-action="quick-player">${ico("plus")} ${esc(quickName())}</button>
        ${roster.length ? `
          <button class="btn ghost" data-action="open-roster">${ico("users")} ${tr("Liste", "List", "Lista")}
            <span class="chip-count">${roster.length}</span></button>` : ""}
      </div>
      <ul class="list players" aria-label="${tr("Ordre des joueurs", "Player order", "Orden de los jugadores")}">
        ${players.map((p, i) => `
          <li>
            <button class="grip" data-i="${i}" aria-label="${tr(`Déplacer ${esc(p)} (flèches haut et bas)`, `Move ${esc(p)} (up and down arrows)`, `Mover a ${esc(p)} (flechas arriba y abajo)`)}">${ico("grip")}</button>
            <span class="num">${i + 1}</span>
            <span class="grow">${esc(p)}</span>
            <button class="icon-btn sm" data-action="player-edit" data-i="${i}" aria-label="${tr(`Modifier le prénom de ${esc(p)}`, `Edit ${esc(p)}'s name`, `Cambiar el nombre de ${esc(p)}`)}">${ico("pencil")}</button>
            <button class="icon-btn sm danger" data-action="player-del" data-i="${i}" aria-label="${tr(`Retirer ${esc(p)} de la partie`, `Remove ${esc(p)} from the game`, `Quitar a ${esc(p)} de la partida`)}">${ico("x")}</button>
          </li>`).join("")}
      </ul>
      <p class="hint">${n < 3
        ? tr("Écris un prénom, ou ajoute des joueurs sans prénom avec le bouton « + ».", "Type a name, or add unnamed players with the “+” button.", "Escribe un nombre o añade jugadores sin nombre con el botón «+».")
        : tr("Maintiens les points et fais glisser pour changer l'ordre. Le crayon corrige un prénom.", "Hold the dots and drag to change the order. The pencil fixes a name.", "Mantén pulsados los puntos y arrastra para cambiar el orden. El lápiz corrige un nombre.")}</p>
      </div>
    </details>`;
  };

  // Bouton de lancement collé en bas de l'écran, avec ce qui manque pour jouer
  const needPlayers = () => {
    const k = 3 - players.length;
    return k > 0 ? tr(`Ajoute encore ${k} joueur${k > 1 ? "s" : ""} pour jouer (3 minimum).`,
      `Add ${k} more player${k !== 1 ? "s" : ""} to play (3 minimum).`,
      `Añade ${k} jugador${k !== 1 ? "es" : ""} más para jugar (mínimo 3).`) : "";
  };
  const launchDock = (action, label, blocker) => `
    <div class="dock sticky">
      ${blocker ? `<p class="hint warn" role="status">${blocker}</p>` : ""}
      <button class="btn primary big" data-action="${action}" ${blocker ? "disabled" : ""}>${label}</button>
    </div>`;
  // Interrupteur « Rôles automatiques » ; summary : ce que ça donne pour cette partie
  const autoSwitch = (key, summary) => `
    <button class="switch-row" data-action="toggle" data-key="${key}" aria-pressed="${settings[key]}">
      <span class="grow">${tr("Rôles automatiques", "Automatic roles", "Roles automáticos")}<small>${settings[key] && summary ? summary
        : tr("Selon le nombre de joueurs", "Based on the number of players", "Según el número de jugadores")}</small></span>
      <span class="switch"></span>
    </button>`;

  const addPlayerForm = () => `
    <form class="add-row" data-form="add-player">
      <input name="name" placeholder="${tr("Nouveau joueur", "New player", "Nuevo jugador")}" aria-label="${tr("Prénom d'un nouveau joueur", "Name of a new player", "Nombre de un nuevo jugador")}" maxlength="20" autocomplete="off" enterkeyhint="done" />
      <button class="btn primary" type="submit" aria-label="${tr("Ajouter le joueur", "Add the player", "Añadir el jugador")}">${ico("plus")}</button>
    </form>`;

  // Boutons « Tout cocher » et « Tout décocher »
  const allNone = (all, none, extra = "") => `
    <button class="btn small ghost" data-action="${all}" ${extra}>${tr("Tout cocher", "Select all", "Marcar todo")}</button>
    <button class="btn small ghost" data-action="${none}" ${extra}>${tr("Tout décocher", "Deselect all", "Desmarcar todo")}</button>`;

  // ---------- Liste de tous les joueurs ----------
  screens.roster = () => {
    const view = rosterView();
    return `
    ${header(tr("Liste des joueurs", "Player list", "Lista de jugadores"), rosterBack)}
    <main class="content">
      <section class="panel">
        <h2>${tr("Dans la partie", "In the game", "En la partida")} <span class="count" id="roster-count">${players.length}/${view.length}</span></h2>
        <div class="cat-actions flat">
          ${allNone("roster-all", "roster-none")}
        </div>
        <ul class="list checks roster">
          ${view.map((name, i) => `
            <li>
              <label>
                <input type="checkbox" class="check-input" data-change="roster" data-i="${i}" ${inGame(name) ? "checked" : ""} />
                <span class="tick">${ico("check")}</span>
                ${avatar(name, "sm")}
                <span class="grow">${esc(name)}${isSaved(name) ? "" : ` <span class="tag">${tr("nouveau", "new", "nuevo")}</span>`}</span>
              </label>
              <button class="icon-btn sm" data-action="roster-edit" data-i="${i}" aria-label="${tr(`Modifier le prénom de ${esc(name)}`, `Edit ${esc(name)}'s name`, `Cambiar el nombre de ${esc(name)}`)}">${ico("pencil")}</button>
              <button class="icon-btn sm danger" data-action="roster-del" data-i="${i}" aria-label="${tr(`Supprimer ${esc(name)} de la liste`, `Delete ${esc(name)} from the list`, `Borrar a ${esc(name)} de la lista`)}">${ico("trash")}</button>
            </li>`).join("")}
        </ul>
        ${addPlayerForm()}
        <p class="hint">${tr("Les joueurs cochés rejoignent la partie. Les nouveaux prénoms sont enregistrés dans la liste au lancement de la partie.",
          "Checked players join the game. New names are saved to the list when the game starts.",
          "Los jugadores marcados entran en la partida. Los nombres nuevos se guardan en la lista al empezar la partida.")}</p>
      </section>
      <button class="btn primary big" data-go="${rosterBack}">${ico("check")} ${tr("Valider", "Done", "Listo")}</button>
    </main>`;
  };

  const stepper = (label, key, min, max, suffix = "", step = 1, show = null) => `
    <div class="stepper">
      <span class="grow">${label}</span>
      <span class="val" aria-live="polite">${show ? show(settings[key]) : settings[key] + suffix}</span>
      <span class="seg">
        <button data-action="step" data-key="${key}" data-d="${-step}" aria-label="${label}${tr(" : moins", ": less", ": menos")}" ${settings[key] <= min ? "disabled" : ""}>${ico("minus")}</button>
        <button data-action="step" data-key="${key}" data-d="${step}" aria-label="${label}${tr(" : plus", ": more", ": más")}" ${settings[key] >= max ? "disabled" : ""}>${ico("plus")}</button>
      </span>
    </div>`;

  // ---------- Couverture : configuration ----------
  const ucLimits = () => {
    const n = players.length;
    // Il doit toujours rester plus de civils que d'imposteurs
    const maxImpostors = Math.max(1, Math.floor((n - 1) / 2));
    return { n, maxImpostors };
  };

  const clampUcSettings = () => {
    applyAuto();
    const { maxImpostors } = ucLimits();
    settings.undercovers = Math.max(0, Math.min(settings.undercovers, maxImpostors));
    settings.whites = Math.max(0, Math.min(settings.whites, maxImpostors - settings.undercovers));
  };

  const ucBody = () => {
    clampUcSettings();
    const { n, maxImpostors } = ucLimits();
    const cats = allCategories();
    const civils = n - settings.undercovers - settings.whites;
    const noImpostor = settings.undercovers + settings.whites === 0;
    const u = settings.undercovers;
    const w = settings.whites;
    const nCats = chosenCats().length;
    const mix = tr(
      `${civils} agent${civils > 1 ? "s" : ""} · ${u} agent${u > 1 ? "s" : ""} double${u > 1 ? "s" : ""} · ${w} incognito${w > 1 ? "s" : ""}`,
      `${civils} agent${civils !== 1 ? "s" : ""} · ${u} double agent${u !== 1 ? "s" : ""} · ${w} incognito${w !== 1 ? "s" : ""}`,
      `${civils} agente${civils !== 1 ? "s" : ""} · ${u} agente${u !== 1 ? "s" : ""} doble${u !== 1 ? "s" : ""} · ${w} incógnito${w !== 1 ? "s" : ""}`);
    const blocker = needPlayers() || (noImpostor
      ? tr("Choisis au moins un agent double ou un Incognito.", "Pick at least one double agent or one Incognito.", "Elige al menos un agente doble o un Incógnito.") : "");
    return { blocker, html: `
        ${playersBlock()}
        <section class="panel">
          <h2>${tr("Rôles", "Roles", "Roles")}</h2>
          ${autoSwitch("autoUc", n >= 3 ? mix : "")}
          ${settings.autoUc ? "" : `
          ${stepper(tr("Agents doubles", "Double agents", "Agentes dobles"), "undercovers", 0, maxImpostors - settings.whites)}
          ${stepper("Incognitos", "whites", 0, maxImpostors - settings.undercovers)}
          <p class="hint">${n >= 3 ? mix : ""}</p>`}
          ${stepper(tr("Chrono par tour", "Timer per round", "Cronómetro por ronda"), "ucTimer", 0, 10, "", 1,
            (v) => (v ? `${v} min` : tr("Sans", "Off", "Sin")))}
        </section>
        <details class="panel fold" data-fold="cats" ${catsOpen ? "open" : ""}>
          <summary>
            <span class="grow">
              <span class="fold-title">${tr("Catégories de mots", "Word categories", "Categorías de palabras")}</span>
              <span class="hint">${tr(
                `${nCats} catégorie${nCats > 1 ? "s" : ""} sur ${cats.length} · ${chosenPairs().length} paires en jeu`,
                `${nCats} of ${cats.length} categor${nCats !== 1 ? "ies" : "y"} · ${chosenPairs().length} pairs in play`,
                `${nCats} de ${cats.length} categoría${nCats !== 1 ? "s" : ""} · ${chosenPairs().length} parejas en juego`)}</span>
            </span>
            <span class="fold-edit">${tr("Modifier", "Edit", "Cambiar")}</span>
            <span class="chev">${ico("chevron")}</span>
          </summary>
          <div class="fold-body">
          <div class="cat-actions flat">
            <button class="btn small ghost" data-action="cats-all">${tr("Toutes", "All", "Todas")}</button>
            <button class="btn small ghost" data-action="cats-none">${tr("Aucune", "None", "Ninguna")}</button>
          </div>
          <div class="chips">
            ${cats.map((c) => `
              <button class="chip ${isCatOn(c) ? "on" : ""}" data-action="cat-toggle" data-cat="${esc(c)}" aria-pressed="${isCatOn(c)}">
                ${ico("check")}${esc(catLabel(c))} <span class="chip-count">${pairsFor(c).length}</span>
              </button>`).join("")}
          </div>
          <button class="btn ghost" data-action="open-words">${tr("Choisir les mots en jeu", "Choose the words in play", "Elegir las palabras en juego")}</button>
          </div>
        </details>` };
  };
  screens.ucSetup = () => {
    const b = ucBody();
    return `
      ${header(tr("Couverture", "Cover", "Tapadera"))}
      <main class="content">
        ${b.html}
        ${launchDock("uc-begin", tr("Distribuer les mots", "Deal the words", "Repartir las palabras"), b.blocker)}
      </main>`;
  };

  const startUndercover = () => {
    if (players.length < 3) { notify(tr("Pas assez de joueurs", "Not enough players", "Faltan jugadores"), needPlayers()); return; }
    clampUcSettings();
    if (settings.undercovers + settings.whites === 0) {
      notify(tr("Aucun imposteur", "No impostor", "Ningún impostor"), tr("Choisis au moins un agent double ou un Incognito.", "Pick at least one double agent or one Incognito.", "Elige al menos un agente doble o un Incógnito."));
      return;
    }
    const pairs = chosenPairs();
    if (!pairs.length) {
      notify(tr("Aucun mot", "No words", "Ninguna palabra"), chosenCats().length
        ? tr("Aucune paire n'est cochée dans les catégories choisies. Coche des mots dans « Choisir les mots en jeu ».",
          "No pair is checked in the chosen categories. Check some words in “Choose the words in play”.",
          "No hay ninguna pareja marcada en las categorías elegidas. Marca palabras en «Elegir las palabras en juego».")
        : tr("Choisis au moins une catégorie de mots.", "Pick at least one word category.", "Elige al menos una categoría de palabras."));
      return;
    }
    commitPlayers();
    startRound();
    const pair = pickLeastDrawn(pairs, "words", pairId);
    const [civilWord, ucWord] = Math.random() < 0.5 ? [pair[0], pair[1]] : [pair[1], pair[0]];

    // Les imposteurs sont tirés équitablement, puis on mélange leurs rôles
    const impostors = pickSpecial("uc", settings.undercovers + settings.whites);
    const impRoles = shuffle(Array.from({ length: impostors.size }, (_, i) => (i < settings.undercovers ? "undercover" : "white")));
    let k = 0;
    const shuffled = players.map((_, i) => (impostors.has(i) ? impRoles[k++] : "civil"));

    game = {
      civilWord,
      ucWord,
      players: players.map((name, i) => ({ name, role: shuffled[i], alive: true })),
      revealIndex: 0,
      revealed: false,
      round: 1,
      eliminated: null,
      result: null
    };
    sfx("deal");
    go("ucPass");
  };

  const wordOf = (p) => p.role === "civil" ? game.civilWord : p.role === "undercover" ? game.ucWord : null;

  // ---------- Distribution (commun aux trois jeux) ----------
  const DEAL = () => tr("Distribution", "Dealing", "Reparto");
  const YOUR_ROLE = () => tr("voici ton rôle :", "here is your role:", "este es tu rol:");
  const LETS_START = () => tr("C'est bon, on commence !", "Got it, let's start!", "¡Vale, empezamos!");
  const LETS_GO = () => tr("C'est bon, on y va !", "Got it, let's go!", "¡Vale, vamos!");
  const HIDE_PASS = () => tr("C'est bon, cacher et passer", "Got it, hide and pass", "Vale, ocultar y pasar");
  const CONTINUE = () => tr("Continuer", "Continue", "Continuar");
  const ELIMINATED = () => tr("Éliminé", "Eliminated", "Eliminado");
  const GAME_OVER = () => tr("Fin de partie", "Game over", "Fin de la partida");
  const PLAY_AGAIN = () => tr("Rejouer", "Play again", "Jugar otra vez");
  const CHANGE_SETTINGS = () => tr("Changer les réglages", "Change settings", "Cambiar los ajustes");
  const AGENT = () => tr("Agent", "Agent", "Agente");
  const passScreen = (title, name, step, total, action) => `
    ${header(title, "home")}
    <main class="content center">
      <div class="stage">
        <p class="step">${tr("Joueur", "Player", "Jugador")} ${step} / ${total}</p>
        ${avatar(name, "xl")}
        <p class="lead">${tr("Passe le téléphone à", "Pass the phone to", "Pasa el teléfono a")}</p>
        <p class="player-name">${esc(name)}</p>
      </div>
      <div class="dock">
        <p class="hint">${tr("Les autres ne regardent pas l'écran !", "Everyone else, don't look at the screen!", "¡Los demás no miran la pantalla!")}</p>
        <button class="btn primary big" data-action="${action}">${tr(`Je suis ${esc(name)}, voir mon secret`, `I'm ${esc(name)}, show my secret`, `Soy ${esc(name)}, ver mi secreto`)}</button>
      </div>
    </main>`;

  screens.ucPass = () => {
    const p = game.players[game.revealIndex];
    if (!game.revealed) {
      return passScreen(DEAL(), p.name, game.revealIndex + 1, game.players.length, "uc-reveal");
    }
    const w = wordOf(p);
    const isLast = game.revealIndex === game.players.length - 1;
    return `
      ${header(DEAL(), "home")}
      <main class="content center">
        <div class="stage">
        <p class="lead">${esc(p.name)}, ${w ? tr("ton mot est", "your word is", "tu palabra es") : YOUR_ROLE()}</p>
        ${w ? `<div class="secret">${esc(w)}</div>` : ROLE_CARDS.incognito()}
        <p class="hint">${w
          ? tr("Mémorise-le bien. Tu ne sais pas si tu es agent ou agent double…", "Memorize it well. You don't know if you're an agent or the double agent…", "Memorízala bien. No sabes si eres agente o agente doble…")
          : tr("Tu n'as pas de mot ! Écoute les autres et bluffe pour ne pas te faire repérer.", "You have no word! Listen to the others and bluff so you don't get caught.", "¡No tienes palabra! Escucha a los demás y farolea para que no te pillen.")}</p>
        </div>
        <div class="dock">
        <button class="btn primary big" data-action="uc-next">${isLast ? LETS_START() : HIDE_PASS()}</button>
      </div>
      </main>`;
  };

  // ---------- Couverture : partie ----------
  const alive = () => game.players.filter((p) => p.alive);

  const pickStarter = () => {
    const candidates = alive().filter((p) => p.role !== "white");
    return pick(candidates.length ? candidates : alive()).name;
  };

  screens.ucPlay = () => {
    if (!game.starter) game.starter = pickStarter();
    const order = alive();
    const s = order.findIndex((p) => p.name === game.starter);
    const ordered = order.slice(s).concat(order.slice(0, s));
    return `
      ${header(tr(`Tour ${game.round}`, `Round ${game.round}`, `Ronda ${game.round}`), "home")}
      <main class="content">
        <section class="panel">
          <p class="lead">${tr("Chacun dit <strong>un mot</strong> pour décrire son mot secret, dans cet ordre :", "Everyone says <strong>one word</strong> to describe their secret word, in this order:", "Cada uno dice <strong>una palabra</strong> para describir su palabra secreta, en este orden:")}</p>
          <ol class="order">
            ${ordered.map((p) => `<li>${avatar(p.name, "sm")} ${esc(p.name)}${p.name === game.starter ? ` <span class="tag">${tr("commence", "starts", "empieza")}</span>` : ""}</li>`).join("")}
          </ol>
        </section>
        ${game.endsAt ? `<div class="center"><div class="timer" id="timer">${fmtTime(game.endsAt - Date.now())}</div></div>` : ""}
        ${game.players.some((p) => !p.alive) ? `
          <section class="panel">
            <h2>${tr("Éliminés", "Eliminated", "Eliminados")}</h2>
            <ul class="list compact">
              ${game.players.filter((p) => !p.alive).map((p) => `<li><span class="grow strike">${esc(p.name)}</span>${roleBadge(p.role)}</li>`).join("")}
            </ul>
          </section>` : ""}
        <button class="btn primary big" data-go="ucVote">${ico("vote")} ${tr("Passer au vote", "Go to the vote", "Pasar a la votación")}</button>
        <button class="btn ghost" data-go="ucPeek">${ico("eye")} ${tr("Revoir mon mot", "See my word again", "Volver a ver mi palabra")}</button>
      </main>`;
  };

  const roleBadge = (role) => ({
    civil: `<span class="badge civil">${AGENT()}</span>`,
    undercover: `<span class="badge uc">${tr("Agent double", "Double agent", "Agente doble")}</span>`,
    white: '<span class="badge white">Incognito</span>'
  }[role]);

  screens.ucPeek = () => `
    ${header(tr("Revoir mon mot", "See my word again", "Volver a ver mi palabra"), "ucPlay")}
    <main class="content">
      <p class="lead">${tr("Qui veut revoir son mot ?", "Who wants to see their word again?", "¿Quién quiere volver a ver su palabra?")}</p>
      <div class="grid">
        ${alive().map((p) => `<button class="btn tile" data-action="uc-peek" data-name="${esc(p.name)}">${avatar(p.name)}<span class="grow">${esc(p.name)}</span></button>`).join("")}
      </div>
    </main>`;

  screens.ucPeekShow = () => {
    const p = game.players.find((x) => x.name === game.peek);
    const w = wordOf(p);
    return `
      ${header(p.name, "ucPlay")}
      <main class="content center">
        <div class="stage">
        ${w ? `<div class="secret">${esc(w)}</div>` : ROLE_CARDS.incognito()}
        </div>
        <div class="dock">
        <button class="btn primary big" data-go="ucPlay">${tr("Cacher", "Hide", "Ocultar")}</button>
      </div>
      </main>`;
  };

  screens.ucVote = () => `
    ${header(VOTE(), "ucPlay")}
    <main class="content">
      <p class="lead">${tr("Tout le monde pointe du doigt un suspect en même temps. Qui est éliminé ?", "Everyone points at a suspect at the same time. Who is eliminated?", "Todos señalan a un sospechoso a la vez. ¿Quién queda eliminado?")}</p>
      <div class="grid">
        ${alive().map((p) => `<button class="btn tile" data-action="uc-eliminate" data-name="${esc(p.name)}">${avatar(p.name)}<span class="grow">${esc(p.name)}</span></button>`).join("")}
      </div>
    </main>`;

  const checkUcEnd = () => {
    const a = alive();
    const civils = a.filter((p) => p.role === "civil").length;
    const impostors = a.length - civils;
    if (impostors === 0) return "civils";
    if (civils <= 1) return "impostors";
    return null;
  };

  screens.ucEliminated = () => {
    const p = game.eliminated;
    if (p.role === "white" && !game.whiteGuessed) {
      return `
        ${header(ELIMINATED(), "home")}
        <main class="content center">
        <div class="stage">
          ${avatar(p.name, "xl")}
          <p class="player-name">${esc(p.name)}</p>
          <p class="lead">${tr("était…", "was…", "era…")}</p>
          <div class="secret white">Incognito</div>
          <p class="lead">${tr("Dernière chance ! Trouve le mot des agents :", "Last chance! Find the agents' word:", "¡Última oportunidad! Encuentra la palabra de los agentes:")}</p>
          <form class="stack full" data-form="white-guess">
            <input name="guess" class="guess-input" placeholder="${tr("Le mot des agents", "The agents' word", "La palabra de los agentes")}" autocomplete="off" autocapitalize="off" />
            <button class="btn primary big" type="submit">${tr("Valider ma réponse", "Submit my answer", "Validar mi respuesta")}</button>
          </form>
          <p class="hint">${tr("Les accents et les petites fautes de frappe sont acceptés.", "Missing accents and small typos are accepted.", "Se aceptan tildes olvidadas y pequeñas erratas.")}</p>
          </div>
      </main>`;
    }
    if (p.role === "white") {
      // On ne révèle pas le mot des civils : la partie continue
      return `
        ${header(tr("L'Incognito s'est trompé", "The Incognito was wrong", "El Incógnito se ha equivocado"), "home")}
        <main class="content center">
        <div class="stage">
          <div class="verdict wrong">
            <div class="verdict-icon">${ico("x")}</div>
            <p class="verdict-title">${tr("Mauvais mot !", "Wrong word!", "¡Palabra incorrecta!")}</p>
            <p class="verdict-guess">${tr(`« ${esc(game.whiteGuess)} »`, `“${esc(game.whiteGuess)}”`, `«${esc(game.whiteGuess)}»`)}</p>
            <p>${tr("n'est pas le mot des agents.", "is not the agents' word.", "no es la palabra de los agentes.")}</p>
          </div>
          <p class="lead">${tr(`<strong>${esc(p.name)}</strong> (l'Incognito) est éliminé.<br/>La partie continue !`, `<strong>${esc(p.name)}</strong> (the Incognito) is eliminated.<br/>The game goes on!`, `<strong>${esc(p.name)}</strong> (el Incógnito) queda eliminado.<br/>¡La partida sigue!`)}</p>
          </div>
        <div class="dock">
        <button class="btn primary big" data-action="uc-continue">${CONTINUE()}</button>
        </div>
      </main>`;
    }
    return `
      ${header(ELIMINATED(), "home")}
      <main class="content center">
        <div class="stage">
        ${avatar(p.name, "xl")}
          <p class="player-name">${esc(p.name)}</p>
        <p class="lead">${tr("était", "was", "era")}</p>
        <div class="role-reveal">${roleBadge(p.role)}</div>
        </div>
        <div class="dock">
        <button class="btn primary big" data-action="uc-continue">${CONTINUE()}</button>
      </div>
      </main>`;
  };

  const finishUc = (winner) => {
    // Points : agent 2, Incognito 6, agent double 10
    game.result = winner;
    game.players.forEach((p) => {
      if (winner === "civils" && p.role === "civil") addScore(p.name, 2);
      if (winner === "impostors" && p.role === "undercover") addScore(p.name, 10);
      if (winner === "impostors" && p.role === "white" && p.alive) addScore(p.name, 6);
      if (winner === "white" && p.name === game.eliminated.name) addScore(p.name, 6);
    });
    recordStats(game.players.map((p) => [p.name, "uc-" + p.role,
      winner === "white" ? p.name === game.eliminated.name
        : winner === "civils" ? p.role === "civil" : p.role !== "civil"]));
    endJingle(winner === "civils" ? "good" : "evil");
    go("ucEnd");
  };

  screens.ucEnd = () => {
    const titles = {
      civils: [heroIcon("sparkles", "civil"), tr("Les agents gagnent !", "The agents win!", "¡Ganan los agentes!")],
      impostors: [heroIcon("spy", "uc"), tr("Les imposteurs gagnent !", "The impostors win!", "¡Ganan los impostores!")],
      white: [heroIcon("help"), tr(`${esc(game.eliminated.name)} (l'Incognito) a trouvé le mot et gagne !`, `${esc(game.eliminated.name)} (the Incognito) found the word and wins!`, `¡${esc(game.eliminated.name)} (el Incógnito) ha encontrado la palabra y gana!`)]
    };
    const [emoji, title] = titles[game.result];
    return `
      ${header(GAME_OVER(), "home")}
      ${confetti()}
      <main class="content">
        <div class="center">
          ${emoji}
          <h2 class="win">${title}</h2>
          <p class="lead">${tr("Mot des agents :", "Agents' word:", "Palabra de los agentes:")} <strong>${esc(game.civilWord)}</strong><br/>
          ${tr("Mot de l'agent double :", "Double agent's word:", "Palabra del agente doble:")} <strong>${esc(game.ucWord)}</strong></p>
        </div>
        <section class="panel">
          <ul class="list compact">
            ${game.players.map((p) => `<li>${avatar(p.name, "sm")}<span class="grow ${p.alive ? "" : "strike"}">${esc(p.name)}</span>${roleBadge(p.role)}</li>`).join("")}
          </ul>
        </section>
        ${endFoot("uc-begin")}
      </main>`;
  };

  // ---------- Infiltration ----------
  const SETTINGS_TITLE = () => tr("Réglages", "Settings", "Ajustes");
  const DEAL_ROLES = () => tr("Distribuer les rôles", "Deal the roles", "Repartir los roles");
  const iLimits = () => Math.max(1, Math.floor((players.length - 1) / 2));
  // Par défaut : 1 erreur permise à 4-5 joueurs, 2 à partir de 6
  const autoMistakes = () => (players.length >= 6 ? 2 : 1);
  const mistakesAllowed = () => settings.mistakes || autoMistakes();

  const iBody = () => {
    applyAuto();
    settings.infiltres = Math.max(0, Math.min(settings.infiltres, iLimits()));
    const k = settings.infiltres;
    return { blocker: needPlayers() || (k ? "" : tr("Choisis au moins un infiltré.", "Pick at least one infiltrator.", "Elige al menos un infiltrado.")), html: `
        ${playersBlock()}
        <section class="panel">
          <h2>${SETTINGS_TITLE()}</h2>
          ${autoSwitch("autoI", tr(`${k} infiltré${k > 1 ? "s" : ""}`, `${k} infiltrator${k !== 1 ? "s" : ""}`, `${k} infiltrado${k !== 1 ? "s" : ""}`))}
          ${settings.autoI ? "" : stepper(tr("Infiltrés", "Infiltrators", "Infiltrados"), "infiltres", 0, iLimits())}
          ${stepper(tr("Durée du mime", "Mime duration", "Duración de la mímica"), "mimeTime", 5, 60, " s", 5)}
          ${stepper(tr("Erreurs permises", "Mistakes allowed", "Errores permitidos"), "mistakes", 0, 3, "", 1, (v) => (v ? v : `Auto (${autoMistakes()})`))}
          <p class="hint">${tr("Si les joueurs éliminent ce nombre d'agents par erreur, les infiltrés gagnent.", "If the players eliminate this many agents by mistake, the infiltrators win.", "Si los jugadores eliminan por error a este número de agentes, ganan los infiltrados.")}</p>
        </section>
        <section class="panel">
          <h2>${tr("Mode agent double", "Double agent mode", "Modo agente doble")}</h2>
          <button class="switch-row" data-action="toggle" data-key="iUndercover" aria-pressed="${settings.iUndercover}">
            <span class="grow">${tr("Les infiltrés reçoivent un mime proche<small>Ils ne savent pas qu'ils sont infiltrés</small>", "Infiltrators get a similar mime<small>They don't know they are infiltrators</small>", "Los infiltrados reciben una mímica parecida<small>No saben que son infiltrados</small>")}</span>
            <span class="switch"></span>
          </button>
        </section>
        <section class="panel">
          <h2>Mimes</h2>
          <p class="hint">${settings.iUndercover
            ? tr(`${activeItems("mimePairs").length} paires de mimes en jeu.`, `${activeItems("mimePairs").length} mime pairs in play.`, `${activeItems("mimePairs").length} parejas de mímicas en juego.`)
            : tr(`${singleMimes().length} mimes en jeu : les mimes simples et chaque mime des paires cochées.`, `${singleMimes().length} mimes in play: the single mimes and each mime of the checked pairs.`, `${singleMimes().length} mímicas en juego: las mímicas sueltas y cada mímica de las parejas marcadas.`)}</p>
          <div class="row two">
            <button class="btn ghost" data-action="open-list" data-kind="mimes">${LISTS.mimes.title}</button>
            <button class="btn ghost" data-action="open-list" data-kind="mimePairs">${LISTS.mimePairs.title}</button>
          </div>
        </section>` };
  };
  screens.iSetup = () => {
    const b = iBody();
    return `
      ${header(INFILTRATION())}
      <main class="content">
        ${b.html}
        ${launchDock("i-begin", DEAL_ROLES(), b.blocker)}
      </main>`;
  };

  const startInfiltres = () => {
    if (players.length < 3) { notify(tr("Pas assez de joueurs", "Not enough players", "Faltan jugadores"), needPlayers()); return; }
    applyAuto();
    if (!settings.infiltres) {
      notify(tr("Aucun infiltré", "No infiltrator", "Ningún infiltrado"), tr("Choisis au moins un infiltré.", "Pick at least one infiltrator.", "Elige al menos un infiltrado."));
      return;
    }
    const undercover = settings.iUndercover;
    const list = undercover ? activeItems("mimePairs") : singleMimes();
    if (!list.length) {
      notify(tr("Aucun mime", "No mimes", "Ninguna mímica"), undercover
        ? tr("Coche au moins une paire dans « Paires de mimes ».", "Check at least one pair in “Mime pairs”.", "Marca al menos una pareja en «Parejas de mímicas».")
        : tr("Coche au moins un mime dans « Mimes ».", "Check at least one mime in “Mimes”.", "Marca al menos una mímica en «Mímicas»."));
      return;
    }
    commitPlayers();
    startRound();
    const chosen = pickLeastDrawn(list, undercover ? "mimePairs" : "mimes", itemId);
    // En mode agent double, on tire au sort quel mime de la paire va aux agents
    const [mime, infMime] = undercover
      ? (Math.random() < 0.5 ? [chosen[0], chosen[1]] : [chosen[1], chosen[0]])
      : [chosen, null];
    const nb = Math.max(1, Math.min(settings.infiltres, iLimits()));
    const infiltres = pickSpecial("i", nb);
    igame = {
      mime,
      infMime,
      players: players.map((name, i) => ({ name, infiltre: infiltres.has(i), alive: true })),
      nb,
      revealIndex: 0,
      revealed: false,
      mistakes: 0,
      eliminated: null,
      result: null
    };
    sfx("deal");
    go("iPass");
  };

  screens.iPass = () => {
    const p = igame.players[igame.revealIndex];
    if (!igame.revealed) {
      return passScreen(DEAL(), p.name, igame.revealIndex + 1, igame.players.length, "i-reveal");
    }
    const isLast = igame.revealIndex === igame.players.length - 1;
    if (igame.infMime) {
      // Mode agent double : chacun voit son mime, sans connaître son rôle
      return `
        ${header(DEAL(), "home")}
        <main class="content center">
        <div class="stage">
          <p class="lead">${esc(p.name)}, ${tr("ton mime :", "your mime:", "tu mímica:")}</p>
          <div class="secret long">${esc(p.infiltre ? igame.infMime : igame.mime)}</div>
          <p class="hint">${tr("Au bip, fais ce mime en même temps que les autres. Attention : les infiltrés ont un mime proche… et ne savent pas qu'ils sont infiltrés !",
            "At the beep, do this mime at the same time as the others. Careful: the infiltrators have a similar mime… and don't know they are infiltrators!",
            "Al pitido, haz esta mímica a la vez que los demás. Cuidado: los infiltrados tienen una mímica parecida… ¡y no saben que son infiltrados!")}</p>
          </div>
        <div class="dock">
        <button class="btn primary big" data-action="i-next">${isLast ? LETS_GO() : HIDE_PASS()}</button>
        </div>
      </main>`;
    }
    return `
      ${header(DEAL(), "home")}
      <main class="content center">
        <div class="stage">
        <p class="lead">${esc(p.name)}, ${p.infiltre ? YOUR_ROLE() : tr("tu es <strong>agent</strong>. Ton mime :", "you are an <strong>agent</strong>. Your mime:", "eres <strong>agente</strong>. Tu mímica:")}</p>
        ${p.infiltre ? ROLE_CARDS.infiltre() : `<div class="secret long">${esc(igame.mime)}</div>`}
        <p class="hint">${p.infiltre
          ? tr("Tu n'as pas de mime. Au bip, observe vite les autres et imite-les sans te faire repérer !", "You have no mime. At the beep, quickly watch the others and copy them without getting caught!", "No tienes mímica. Al pitido, observa rápido a los demás e imítalos sin que te pillen.")
          : tr("Au bip, fais ce mime en même temps que les autres. Les infiltrés vont essayer de te copier.", "At the beep, do this mime at the same time as the others. The infiltrators will try to copy you.", "Al pitido, haz esta mímica a la vez que los demás. Los infiltrados intentarán copiarte.")}</p>
        </div>
        <div class="dock">
        <button class="btn primary big" data-action="i-next">${isLast ? LETS_GO() : HIDE_PASS()}</button>
      </div>
      </main>`;
  };

  const iAlive = () => igame.players.filter((p) => p.alive);
  const iStatus = () => {
    const left = igame.players.filter((p) => p.infiltre && p.alive).length;
    const errors = mistakesAllowed() - igame.mistakes;
    return tr(
      `${left} infiltré${left > 1 ? "s" : ""} à trouver · ${errors} erreur${errors > 1 ? "s" : ""} permise${errors > 1 ? "s" : ""}`,
      `${left} infiltrator${left !== 1 ? "s" : ""} to find · ${errors} mistake${errors !== 1 ? "s" : ""} allowed`,
      `${left} infiltrado${left !== 1 ? "s" : ""} por encontrar · ${errors} error${errors !== 1 ? "es" : ""} permitido${errors !== 1 ? "s" : ""}`);
  };

  screens.iReady = () => `
    ${header(INFILTRATION(), "home")}
    <main class="content center">
      <p class="lead">${tr(
        `Posez le téléphone au milieu.<br/>Au <strong>bip</strong>, tout le monde mime pendant <strong>${settings.mimeTime} secondes</strong>.`,
        `Put the phone in the middle.<br/>At the <strong>beep</strong>, everyone mimes for <strong>${settings.mimeTime} seconds</strong>.`,
        `Poned el teléfono en el centro.<br/>Al <strong>pitido</strong>, todos hacen la mímica durante <strong>${settings.mimeTime} segundos</strong>.`)}</p>
      <button class="ready-btn" data-action="i-ready">${tr("PRÊT", "READY", "LISTOS")}</button>
      <p class="hint">${iStatus()}</p>
    </main>`;

  // ============================================================
  //  SON : bips du jeu, effets sonores et musique des menus
  //  Tout est fabriqué par l'appli (Web Audio) : aucun fichier son.
  // ============================================================
  let audioCtx = null;
  let sfxOut = null;   // effets sonores
  let musicOut = null; // musique des menus
  const audio = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      sfxOut = audioCtx.createGain();
      sfxOut.connect(audioCtx.destination);
      musicOut = audioCtx.createGain();
      musicOut.gain.value = 0;
      musicOut.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended" && document.visibilityState === "visible") audioCtx.resume();
    return audioCtx;
  };
  // Une note : attaque rapide puis extinction ; slide : fréquence d'arrivée
  const note = (out, freq, t, dur, vol, type = "sine", slide = 0) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  };
  // Un souffle filtré (cartes, claquement de doigts, charleston)
  let noiseBuffer = null;
  const hiss = (out, t, dur, vol, freq, type = "bandpass") => {
    if (!noiseBuffer) {
      noiseBuffer = audioCtx.createBuffer(1, audioCtx.sampleRate / 2, audioCtx.sampleRate);
      const d = noiseBuffer.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = audioCtx.createBufferSource();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    src.buffer = noiseBuffer;
    filter.type = type;
    filter.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(gain).connect(out);
    src.start(t);
    src.stop(t + dur + 0.02);
  };

  // Bips du jeu (compte à rebours, début et fin du mime, fin du chrono) :
  // ils font partie du jeu et restent actifs même sans effets sonores
  const beep = (freq = 880, dur = 0.15) => {
    try {
      const ctx = audio();
      note(ctx.destination, freq, ctx.currentTime, dur, 0.4, "square");
    } catch (e) { /* pas de son disponible */ }
  };

  // Effets sonores (Paramètres › Son)
  const SFX = {
    tap: (t) => note(sfxOut, 520, t, 0.05, 0.05, "sine", 380),
    pop: (t) => note(sfxOut, 440, t, 0.1, 0.12, "sine", 880),
    deal: (t) => [0, 0.07, 0.14].forEach((d, i) => hiss(sfxOut, t + d, 0.06, 0.14, 2400 + i * 500)),
    reveal: (t) => { note(sfxOut, 660, t, 0.14, 0.12, "triangle"); note(sfxOut, 990, t + 0.09, 0.3, 0.12, "triangle"); },
    out: (t) => note(sfxOut, 180, t, 0.32, 0.3, "triangle", 60),
    good: (t) => { note(sfxOut, 784, t, 0.12, 0.13, "triangle"); note(sfxOut, 1175, t + 0.1, 0.35, 0.13, "triangle"); },
    bad: (t) => note(sfxOut, 160, t, 0.38, 0.12, "sawtooth", 110),
    win: (t) => [523, 659, 784, 1047, 1319].forEach((f, i) => note(sfxOut, f, t + i * 0.1, i === 4 ? 0.7 : 0.16, 0.13, "triangle"))
  };
  const sfx = (name) => {
    if (!settings.sfx) return;
    try { SFX[name](audio().currentTime + 0.01); } catch (e) { /* pas de son disponible */ }
  };

  // Musique des menus : une petite boucle d'espion (basse, accords piqués,
  // vibraphone, claquements de doigts), jouée note par note
  const MUSIC_LABEL = () => tr("Musique", "Music", "Música");
  const MUSIC_VOL = 0.9;
  const STEP = 60 / 104 / 4; // une double croche à 104 battements par minute
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // 8 mesures : [basse, accord]
  const BARS = [
    [45, [57, 60, 64]], [45, [57, 60, 64]], [50, [57, 62, 65]], [45, [57, 60, 64]],
    [53, [57, 60, 65]], [52, [56, 59, 64]], [45, [57, 60, 64]], [52, [56, 59, 64]]
  ];
  // Mélodie : pour chaque mesure, { pas : note }
  const TUNE = [
    { 0: 69, 3: 72, 6: 76, 10: 74, 12: 72 }, { 0: 69 }, { 0: 77, 3: 76, 6: 74, 10: 69 }, { 0: 72, 4: 71, 8: 69 },
    { 0: 69, 3: 72, 6: 77, 10: 76, 12: 72 }, { 0: 71, 4: 68, 8: 64 }, { 2: 69, 4: 72, 6: 76, 8: 81 }, { 0: 80, 4: 76, 8: 71, 12: 68 }
  ];
  const BASS = { 0: 0, 6: 0, 8: 7, 12: 10, 14: 12 };
  const playStep = (n, t) => {
    const bar = Math.floor(n / 16);
    const step = n % 16;
    const [root, chord] = BARS[bar];
    if (BASS[step] !== undefined) {
      const m = root + BASS[step];
      note(musicOut, hz(m), t, 0.3, 0.22, "triangle");
      note(musicOut, hz(m + 12), t, 0.2, 0.05, "sine"); // audible sur un petit haut-parleur
    }
    if (step === 4 || step === 12) {
      chord.forEach((m) => note(musicOut, hz(m), t, 0.12, 0.035, "triangle"));
      hiss(musicOut, t, 0.05, 0.1, 1800);
    }
    if (step % 2 === 0) hiss(musicOut, t, 0.03, step % 4 === 2 ? 0.035 : 0.018, 7000, "highpass");
    const m = TUNE[bar][step];
    if (m) {
      note(musicOut, hz(m), t, 0.55, 0.09, "sine");
      note(musicOut, hz(m + 12), t, 0.25, 0.02, "sine");
    }
  };
  // Musique des chronos : basse qui pulse, tic-tac et arpège, plus rapide
  const CH_ROOTS = [45, 45, 46, 44]; // la, la, si bémol, sol dièse
  const playChrono = (n, t) => {
    const root = CH_ROOTS[Math.floor(n / 16) % CH_ROOTS.length];
    const step = n % 16;
    if (step % 2 === 0) {
      note(musicOut, hz(root), t, 0.16, step % 8 === 0 ? 0.24 : 0.15, "triangle");
      note(musicOut, hz(root + 12), t, 0.1, 0.04, "sine");
    }
    if (step % 4 === 0) note(musicOut, step % 8 === 0 ? 1500 : 1150, t, 0.04, 0.06, "sine"); // tic-tac
    if (step % 2 === 1) hiss(musicOut, t, 0.02, 0.02, 8000, "highpass");
    if (Math.floor(n / 16) % 2 === 1) note(musicOut, hz(root + 24 + [0, 3, 7, 3][step % 4]), t, 0.1, 0.035, "triangle");
  };
  const MUSICS = {
    menu: { step: STEP, length: BARS.length * 16, play: playStep },
    chrono: { step: 60 / 132 / 4, length: CH_ROOTS.length * 16, play: playChrono }
  };
  let musicTimer = null;
  let musicMode = null;
  let musicStep = 0;
  let musicNext = 0;
  const scheduleMusic = () => {
    const m = MUSICS[musicMode];
    // On prépare les notes un tiers de seconde à l'avance
    while (musicNext < audioCtx.currentTime + 0.35) {
      m.play(musicStep, musicNext);
      musicStep = (musicStep + 1) % m.length;
      musicNext += m.step;
    }
  };
  const startMusic = (mode) => {
    if (musicTimer && musicMode === mode) return;
    if (musicTimer) clearInterval(musicTimer);
    const ctx = audio();
    const t = ctx.currentTime;
    musicMode = mode;
    musicStep = 0;
    musicNext = t + 0.15;
    musicOut.gain.cancelScheduledValues(t);
    musicOut.gain.setValueAtTime(0.0001, t);
    musicOut.gain.linearRampToValueAtTime(MUSIC_VOL, t + (mode === "chrono" ? 0.4 : 1.5));
    musicTimer = setInterval(scheduleMusic, 100);
    scheduleMusic();
  };
  const stopMusic = () => {
    if (!musicTimer) return;
    clearInterval(musicTimer);
    musicTimer = null;
    musicMode = null;
    const t = audioCtx.currentTime;
    musicOut.gain.cancelScheduledValues(t);
    musicOut.gain.setValueAtTime(musicOut.gain.value, t);
    musicOut.gain.linearRampToValueAtTime(0.0001, t + 0.3);
  };
  // Un chrono tourne-t-il sur l'écran affiché ?
  const chronoRunning = () => {
    const live = (g) => !!(g && g.endsAt && !g.paused && Date.now() < g.endsAt);
    return (screen === "mPlay" && live(mgame)) || (screen === "ucPlay" && live(game))
      || (screen === "iAction" && actionPhase === "go");
  };
  // Musique des menus dans les menus, musique du chrono quand un chrono tourne,
  // silence le reste de la partie et en arrière-plan.
  // Un navigateur n'autorise le son qu'après un premier appui sur l'écran.
  let soundUnlocked = !!window.AndroidBridge;
  const syncMusic = () => {
    try {
      const mode = !IN_GAME.includes(screen) && screen !== "iAction" ? "menu" : chronoRunning() ? "chrono" : null;
      if (soundUnlocked && settings.music && mode && document.visibilityState === "visible") startMusic(mode);
      else stopMusic();
    } catch (e) { /* pas de son disponible */ }
  };
  const unlockSound = () => {
    if (soundUnlocked) return;
    soundUnlocked = true;
    syncMusic();
  };
  document.addEventListener("pointerdown", unlockSound, true);
  document.addEventListener("keydown", unlockSound, true);
  document.addEventListener("visibilitychange", () => {
    syncMusic();
    try {
      if (document.visibilityState !== "visible" && audioCtx) audioCtx.suspend();
    } catch (e) { /* ignoré */ }
  });

  // Petites musiques de fin de manche (environ 2,5 s) : « good » quand les
  // gentils gagnent (agents, initiés), « evil » quand les méchants gagnent
  // (imposteurs, infiltrés, espions). Elles suivent le réglage Musique ;
  // musique coupée, on garde l'effet sonore de victoire.
  const JINGLES = {
    good: (out, t) => {
      [[67, 0], [72, 0.12], [76, 0.24], [79, 0.36]].forEach(([m, d]) => note(out, hz(m), t + d, 0.16, 0.14, "triangle"));
      [72, 76, 79, 84].forEach((m) => { note(out, hz(m), t + 0.5, 1.4, 0.09, "triangle"); note(out, hz(m + 12), t + 0.5, 0.8, 0.02, "sine"); });
      [[48, 0.5], [43, 0.86], [48, 1.22]].forEach(([m, d]) => note(out, hz(m), t + d, 0.32, 0.22, "triangle"));
      [0.5, 0.86, 1.22].forEach((d) => hiss(out, t + d, 0.12, 0.12, 5000, "highpass"));
      [[84, 1.6], [88, 1.72], [91, 1.84], [96, 1.96]].forEach(([m, d]) => note(out, hz(m), t + d, 0.5, 0.05, "sine"));
    },
    evil: (out, t) => {
      [[64, 0], [63, 0.3], [62, 0.6]].forEach(([m, d]) => { note(out, hz(m), t + d, 0.32, 0.1, "sawtooth"); note(out, hz(m - 12), t + d, 0.32, 0.12, "triangle"); });
      [[61, 0.9], [55, 0.9], [49, 0.9]].forEach(([m]) => note(out, hz(m), t + 0.9, 1.6, 0.08, "sawtooth"));
      note(out, hz(33), t + 0.9, 1.8, 0.3, "triangle");
      note(out, hz(33), t + 0.9, 1.8, 0.1, "sawtooth", hz(28));
      hiss(out, t + 0.9, 1.2, 0.08, 300, "lowpass");
      [0, 0.3, 0.6, 0.9].forEach((d) => hiss(out, t + d, 0.15, 0.1, 120, "lowpass"));
    }
  };
  let jingleOut = null;
  const endJingle = (kind) => {
    try {
      if (settings.music) {
        const ctx = audio();
        if (!jingleOut) { jingleOut = ctx.createGain(); jingleOut.gain.value = 0.9; jingleOut.connect(ctx.destination); }
        JINGLES[kind](jingleOut, ctx.currentTime + 0.05);
      } else sfx("win");
    } catch (e) { /* pas de son disponible */ }
  };

  // Confettis de fin de partie (voir style.css)
  const confetti = () => `
    <div class="confetti" aria-hidden="true">${Array.from({ length: 30 }, (_, i) =>
      `<i style="--x:${Math.round(Math.random() * 100)}%;--d:${(Math.random() * 0.7).toFixed(2)}s;--r:${Math.round(Math.random() * 360)}deg;--c:var(--${["accent", "civil", "uc", "mission"][i % 4]})"></i>`).join("")}</div>`;

  screens.iAction = () => `
    <main class="content center action-screen" id="action">
      <p class="action-label" id="action-label">${tr("Préparez-vous…", "Get ready…", "Preparaos…")}</p>
      <div class="countdown" id="countdown">3</div>
      <div class="progress"><span id="progress"></span></div>
    </main>`;

  let actionPhase = null; // « go » pendant le mime (musique du chrono)
  const runAction = () => {
    actionPhase = null;
    const $ = (id) => document.getElementById(id);
    const set = (label, value, phase) => {
      if (!$("action")) return;
      $("action-label").textContent = label;
      $("countdown").textContent = value;
      $("action").dataset.phase = phase;
    };
    const total = settings.mimeTime;
    let step = 3;
    beep(660, 0.12);
    later(() => {
      const tick = () => {
        step--;
        if (step > 0) {
          set(tr("Préparez-vous…", "Get ready…", "Preparaos…"), step, "ready");
          beep(660, 0.12);
          later(tick, 1000);
          return;
        }
        // Bip de départ : tout le monde mime
        beep(1046, 0.6);
        vibrate(400);
        const start = Date.now();
        set(tr("MIMEZ !", "MIME!", "¡MÍMICA!"), total, "go");
        actionPhase = "go";
        syncMusic();
        let ticked = null;
        const loop = () => {
          const left = total - (Date.now() - start) / 1000;
          if (!$("action")) return;
          const sec = Math.ceil(left);
          $("countdown").textContent = Math.max(0, sec);
          if (sec <= 5 && sec > 0) {
            $("countdown").classList.add("last");
            if (ticked !== sec && sec < total) { ticked = sec; lastSecondsTick(sec); }
          }
          $("progress").style.width = `${Math.max(0, (left / total) * 100)}%`;
          if (left <= 0) {
            // Bip de fin
            beep(440, 0.3);
            later(() => beep(440, 0.5), 380);
            vibrate([300, 100, 300]);
            actionPhase = "stop";
            syncMusic();
            $("countdown").classList.remove("last");
            set(tr("STOP !", "STOP!", "¡STOP!"), "", "stop");
            $("countdown").innerHTML = ico("hand");
            later(() => go("iVote"), 1800);
            return;
          }
          later(loop, 100);
        };
        loop();
      };
      tick();
    }, 1000);
  };

  screens.iVote = () => `
    ${header(VOTE(), "home")}
    <main class="content">
      <p class="lead">${tr("Qui est infiltré ? Discutez, puis éliminez un joueur.", "Who is an infiltrator? Discuss, then eliminate a player.", "¿Quién es infiltrado? Hablad y luego eliminad a un jugador.")}</p>
      <p class="hint">${iStatus()}</p>
      <div class="grid">
        ${iAlive().map((p) => `<button class="btn tile" data-action="i-eliminate" data-name="${esc(p.name)}">${avatar(p.name)}<span class="grow">${esc(p.name)}</span></button>`).join("")}
      </div>
      <button class="btn ghost" data-action="i-redo">${ico("redo")} ${tr("Refaire le mime", "Redo the mime", "Repetir la mímica")}</button>
    </main>`;

  const checkIEnd = () => {
    if (!igame.players.some((p) => p.infiltre && p.alive)) return "agents";
    if (igame.mistakes >= mistakesAllowed()) return "infiltres";
    return null;
  };

  screens.iEliminated = () => {
    const p = igame.eliminated;
    return `
      ${header(ELIMINATED(), "home")}
      <main class="content center">
        <div class="stage">
        ${avatar(p.name, "xl")}
          <p class="player-name">${esc(p.name)}</p>
        <div class="verdict ${p.infiltre ? "right" : "wrong"}">
          <div class="verdict-icon">${ico(p.infiltre ? "check" : "x")}</div>
          <p class="verdict-title">${p.infiltre ? tr("Infiltré démasqué !", "Infiltrator unmasked!", "¡Infiltrado desenmascarado!") : tr("C'était un agent !", "That was an agent!", "¡Era un agente!")}</p>
        </div>
        <p class="hint">${iStatus()}</p>
        </div>
        <div class="dock">
        <button class="btn primary big" data-action="i-continue">${CONTINUE()}</button>
      </div>
      </main>`;
  };

  const finishI = (winner) => {
    igame.result = winner;
    igame.players.forEach((p) => {
      if (winner === "agents" && !p.infiltre) addScore(p.name, 1);
      if (winner === "infiltres" && p.infiltre) addScore(p.name, 3);
    });
    recordStats(igame.players.map((p) => [p.name, p.infiltre ? "i-infiltre" : "i-agent",
      winner === "infiltres" ? p.infiltre : !p.infiltre]));
    endJingle(winner === "agents" ? "good" : "evil");
    go("iEnd");
  };

  screens.iEnd = () => `
    ${header(GAME_OVER(), "home")}
    ${confetti()}
    <main class="content">
      <div class="center">
        ${igame.result === "agents" ? heroIcon("sparkles", "civil") : heroIcon("spy", "uc")}
        <h2 class="win">${igame.result === "agents" ? tr("Les agents gagnent !", "The agents win!", "¡Ganan los agentes!") : tr("Les infiltrés gagnent !", "The infiltrators win!", "¡Ganan los infiltrados!")}</h2>
        <p class="lead">${igame.infMime ? tr("Mime des agents :", "Agents' mime:", "Mímica de los agentes:") : tr("Le mime était :", "The mime was:", "La mímica era:")}</p>
        <div class="secret long small">${esc(igame.mime)}</div>
        ${igame.infMime ? `
          <p class="lead">${tr("Mime des infiltrés :", "Infiltrators' mime:", "Mímica de los infiltrados:")}</p>
          <div class="secret white small">${esc(igame.infMime)}</div>` : ""}
      </div>
      <section class="panel">
        <ul class="list compact">
          ${igame.players.map((p) => `
            <li>${avatar(p.name, "sm")}<span class="grow ${p.alive ? "" : "strike"}">${esc(p.name)}</span>
            ${p.infiltre ? `<span class="badge white">${tr("Infiltré", "Infiltrator", "Infiltrado")}</span>` : `<span class="badge civil">${AGENT()}</span>`}</li>`).join("")}
        </ul>
      </section>
      ${endFoot("i-begin")}
    </main>`;

  // ---------- Missions ----------
  const mLimits = () => Math.max(1, Math.floor((players.length - 1) / 2));

  const mBody = () => {
    applyAuto();
    settings.noMission = Math.max(0, Math.min(settings.noMission, mLimits()));
    const k = settings.noMission;
    return { blocker: needPlayers() || (k ? "" : tr("Choisis au moins un espion.", "Pick at least one spy.", "Elige al menos un espía.")), html: `
        ${playersBlock()}
        <section class="panel">
          <h2>${SETTINGS_TITLE()}</h2>
          ${autoSwitch("autoM", tr(`${k} espion${k > 1 ? "s" : ""}`, `${k} ${k !== 1 ? "spies" : "spy"}`, `${k} espía${k !== 1 ? "s" : ""}`))}
          ${settings.autoM ? "" : stepper(tr("Espions", "Spies", "Espías"), "noMission", 0, mLimits())}
          ${stepper(tr("Durée de la manche", "Round duration", "Duración de la ronda"), "timer", 0, 30, " min")}
          <p class="hint">${tr("Mets 0 min pour jouer sans chrono.", "Set 0 min to play without a timer.", "Pon 0 min para jugar sin cronómetro.")}</p>
        </section>
        <section class="panel">
          <h2>${LISTS.rules.title}</h2>
          <p class="hint">${tr(`${activeItems("rules").length} missions en jeu sur ${listItems("rules").length}.`, `${activeItems("rules").length} of ${listItems("rules").length} missions in play.`, `${activeItems("rules").length} de ${listItems("rules").length} misiones en juego.`)}</p>
          <button class="btn ghost" data-action="open-list" data-kind="rules">${tr("Choisir les missions", "Choose the missions", "Elegir las misiones")}</button>
        </section>` };
  };
  screens.mSetup = () => {
    const b = mBody();
    return `
      ${header(MISSIONS())}
      <main class="content">
        ${b.html}
        ${launchDock("m-begin", DEAL_ROLES(), b.blocker)}
      </main>`;
  };

  const startMission = () => {
    if (players.length < 3) { notify(tr("Pas assez de joueurs", "Not enough players", "Faltan jugadores"), needPlayers()); return; }
    applyAuto();
    if (!settings.noMission) {
      notify(tr("Aucun espion", "No spy", "Ningún espía"), tr("Choisis au moins un espion.", "Pick at least one spy.", "Elige al menos un espía."));
      return;
    }
    const list = activeItems("rules");
    if (!list.length) { notify(tr("Aucune mission", "No missions", "Ninguna misión"), tr("Coche au moins une mission dans « Choisir les missions ».", "Check at least one mission in “Choose the missions”.", "Marca al menos una misión en «Elegir las misiones».")); return; }
    commitPlayers();
    startRound();
    const rule = pickLeastDrawn(list, "rules", itemId);
    const nb = Math.max(1, Math.min(settings.noMission, mLimits()));
    const spies = pickSpecial("m", nb);
    mgame = {
      rule,
      players: players.map((name, i) => ({ name, spy: spies.has(i) })),
      nb,
      revealIndex: 0,
      revealed: false,
      endsAt: null,
      strikes: 0, // réponses ratées : 3 et les espions perdent
      found: null
    };
    sfx("deal");
    go("mPass");
  };

  const spyNames = () => mgame.players.filter((p) => p.spy).map((p) => esc(p.name)).join(", ");

  screens.mPass = () => {
    const p = mgame.players[mgame.revealIndex];
    if (!mgame.revealed) {
      return passScreen(DEAL(), p.name, mgame.revealIndex + 1, mgame.players.length, "m-reveal");
    }
    const isLast = mgame.revealIndex === mgame.players.length - 1;
    return `
      ${header(DEAL(), "home")}
      <main class="content center">
        <div class="stage">
        <p class="lead">${esc(p.name)}, ${p.spy ? YOUR_ROLE() : tr("tu es <strong>initié</strong>. Ta mission secrète :", "you are an <strong>insider</strong>. Your secret mission:", "eres <strong>iniciado</strong>. Tu misión secreta:")}</p>
        ${p.spy ? ROLE_CARDS.espion() : `<div class="secret mission">${esc(mgame.rule)}</div>`}
        <p class="hint">${p.spy
          ? tr("Les autres ont tous une mission secrète. Discute avec eux, observe-les et devine leur mission !", "The others all share a secret mission. Talk with them, watch them and guess their mission!", "Todos los demás comparten una misión secreta. ¡Habla con ellos, obsérvalos y adivina su misión!")
          : tr("Respecte-la pendant toute la manche, sans jamais la dire. Si un initié ne la respecte pas, lui-même ou les autres doivent le signaler : il est éliminé de la manche.", "Follow it during the whole round, without ever saying it. If an insider breaks it, they or the others must call it out: that player is out of the round.", "Respétala durante toda la ronda, sin decirla nunca. Si un iniciado no la respeta, él mismo o los demás deben decirlo: queda eliminado de la ronda.")}</p>
        </div>
        <div class="dock">
        <button class="btn primary big" data-action="m-next">${isLast ? LETS_START() : HIDE_PASS()}</button>
      </div>
      </main>`;
  };

  const fmtTime = (ms) => {
    const t = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  };

  const MAX_STRIKES = 3;
  // Les 3 cases des réponses ratées ; la dernière ratée arrive en tombant
  const strikesRow = () => `
    <div class="strikes" role="img" aria-label="${tr(`Réponses ratées : ${mgame.strikes} sur ${MAX_STRIKES}`, `Missed answers: ${mgame.strikes} of ${MAX_STRIKES}`, `Respuestas falladas: ${mgame.strikes} de ${MAX_STRIKES}`)}">
      ${Array.from({ length: MAX_STRIKES }, (_, i) => `
        <span class="strike-box ${i < mgame.strikes ? "on" : ""} ${i === mgame.strikes - 1 && mgame.newStrike ? "new" : ""}">${ico("x")}</span>`).join("")}
    </div>`;

  screens.mReady = () => `
    ${header(MISSIONS(), "home")}
    <main class="content center">
      <div class="stage">
        <p class="lead">${settings.timer > 0 ? tr(
          `Posez le téléphone au milieu.<br/>Appuyez sur <strong>Prêt</strong> pour lancer le chrono de <strong>${settings.timer} min</strong>.`,
          `Put the phone in the middle.<br/>Tap <strong>Ready</strong> to start the <strong>${settings.timer} min</strong> timer.`,
          `Poned el teléfono en el centro.<br/>Pulsad <strong>Listos</strong> para lanzar el cronómetro de <strong>${settings.timer} min</strong>.`)
        : tr("Posez le téléphone au milieu.<br/>Appuyez sur <strong>Prêt</strong> pour commencer.", "Put the phone in the middle.<br/>Tap <strong>Ready</strong> to begin.", "Poned el teléfono en el centro.<br/>Pulsad <strong>Listos</strong> para empezar.")}</p>
        <button class="ready-btn" data-action="m-ready">${tr("PRÊT", "READY", "LISTOS")}</button>
        <p class="hint">${tr(`Les espions ont droit à ${MAX_STRIKES} réponses ratées.`, `The spies are allowed ${MAX_STRIKES} missed answers.`, `Los espías tienen derecho a ${MAX_STRIKES} respuestas falladas.`)}</p>
      </div>
    </main>`;

  // Écran de la manche : le temps défile en grand, sur la couleur du jeu,
  // et l'espion propose une réponse quand il pense avoir trouvé la règle
  const ANSWER_ASK = () => tr("Dis ta réponse à voix haute. <strong>Initiés</strong>, est-ce la bonne mission ?", "Say your answer out loud. <strong>Insiders</strong>, is it the right mission?", "Di tu respuesta en voz alta. <strong>Iniciados</strong>, ¿es la misión correcta?");
  const triesLeft = () => {
    const left = MAX_STRIKES - mgame.strikes;
    return tr(`Encore ${left} essai${left > 1 ? "s" : ""}.`, `${left} ${left > 1 ? "tries" : "try"} left.`, `Quedan ${left} intento${left > 1 ? "s" : ""}.`);
  };
  // attrs : data-choice (fenêtre) ou data-action="m-answer" (dans la page)
  const answerButtons = (inline) => `
    <div class="answer-choices">
      <button class="btn danger-fill answer" ${inline ? 'data-action="m-answer"' : ""} data-choice="miss">${ico("x")}<span>${tr("Raté", "Missed", "Fallado")}</span></button>
      <button class="btn found-fill answer" ${inline ? 'data-action="m-answer"' : ""} data-choice="found">${ico("check")}<span>${tr("Trouvé", "Found", "Acertado")}</span></button>
    </div>`;
  const chronoLeft = (g) => (g.paused ? g.pausedLeft : g.endsAt - Date.now());
  const timeOver = () => !!(mgame.endsAt && !mgame.paused && Date.now() >= mgame.endsAt);

  // Écran de la manche : le temps défile en grand, sur la couleur du jeu.
  // Avant la fin : gros bouton « Proposer une réponse » (le chrono se met en pause).
  // Après la fin : les réponses se donnent directement dans la page.
  screens.mPlay = () => {
    const timed = !!mgame.endsAt;
    const over = timeOver();
    const spies = `<p class="lead">${mgame.nb > 1 ? tr("Les espions :", "The spies:", "Los espías:") : tr("L'espion :", "The spy:", "El espía:")} <strong>${spyNames()}</strong></p>`;
    if (over) {
      return `
    ${header(tr("Manche en cours", "Round in progress", "Ronda en curso"), "home")}
    <main class="content center chrono-screen" id="chrono" data-phase="over">
      <div class="stage">
        ${spies}
        ${strikesRow()}
        <p class="action-label" id="chrono-label">${TIME_UP()}</p>
        <div class="answer-panel">
          <p class="lead">${ANSWER_ASK()}</p>
          <p class="hint">${triesLeft()}</p>
          ${answerButtons(true)}
        </div>
      </div>
    </main>`;
    }
    const left = timed ? chronoLeft(mgame) : 0;
    return `
    ${header(tr("Manche en cours", "Round in progress", "Ronda en curso"), "home")}
    <main class="content center chrono-screen" id="chrono" data-phase="${!timed ? "free" : "run"}">
      <div class="stage">
        ${spies}
        ${strikesRow()}
        ${timed ? `
          <p class="action-label" id="chrono-label">${mgame.paused ? tr("En pause", "Paused", "En pausa") : tr("Temps restant", "Time left", "Tiempo restante")}</p>
          <div class="countdown" id="timer">${fmtTime(left)}</div>
          <div class="progress"><span id="timer-bar" style="width:${Math.max(0, (left / mgame.duration) * 100)}%"></span></div>`
        : `<div class="chrono-free">${ico("chat")}</div>
          <p class="action-label">${tr("Discussion libre", "Free discussion", "Conversación libre")}</p>`}
        <p class="hint">${tr("Discutez ensemble. Les initiés respectent leur mission ; un initié qui ne la respecte pas est dénoncé et éliminé de la manche.",
          "Talk together. The insiders follow their mission; an insider who breaks it is called out and is out of the round.",
          "Hablad entre todos. Los iniciados respetan su misión; un iniciado que no la respeta es delatado y queda eliminado de la ronda.")}</p>
      </div>
      <div class="dock">
        <button class="propose-btn" data-action="m-propose">${ico("help")} ${tr("Proposer une réponse", "Suggest an answer", "Proponer una respuesta")}</button>
        <p class="hint">${timed
          ? tr("Le chrono se met en pause pendant la réponse.", "The timer pauses during the answer.", "El cronómetro se pausa durante la respuesta.")
          : mgame.nb > 1
            ? tr("Quand les espions pensent avoir trouvé la règle", "When the spies think they've found the rule", "Cuando los espías crean haber encontrado la regla")
            : tr("Quand l'espion pense avoir trouvé la règle", "When the spy thinks they've found the rule", "Cuando el espía crea haber encontrado la regla")}</p>
      </div>
    </main>`;
  };

  const TIME_UP = () => tr("Temps écoulé !", "Time's up!", "¡Se acabó el tiempo!");
  // 5 dernières secondes : un tic aigu par seconde (bip du jeu, toujours actif)
  const lastSecondsTick = (sec) => { beep(sec === 1 ? 1568 : 1319, 0.08); vibrate(35); };

  // Chrono affiché dans #timer ; g.endsAt : fin du chrono, g.duration : sa durée
  // (Missions, Couverture). #timer-bar et #chrono sont facultatifs.
  // onOver : appelé une fois à la fin du chrono (Missions : l'écran change)
  const startTimer = (g, onOver = null) => {
    if (!g || !g.endsAt) return;
    const loop = () => {
      const el = document.getElementById("timer");
      if (!el) return;
      const box = document.getElementById("chrono");
      const bar = document.getElementById("timer-bar");
      const left = chronoLeft(g);
      const sec = Math.ceil(left / 1000);
      el.textContent = fmtTime(left);
      if (bar && g.duration) bar.style.width = `${Math.max(0, (left / g.duration) * 100)}%`;
      if (g.paused) return;
      if (left <= 0) {
        // Une seule alarme, même si l'écran est réaffiché ensuite
        if (!g.rang) { g.rang = true; vibrate([300, 150, 300]); beep(440, 0.4); later(() => beep(440, 0.6), 450); }
        el.classList.remove("last");
        el.classList.add("done");
        if (box) box.dataset.phase = "over";
        const label = document.getElementById("chrono-label");
        if (label) label.textContent = TIME_UP();
        syncMusic();
        if (onOver) onOver();
        return;
      }
      if (sec <= 5) {
        el.classList.add("last");
        if (box) box.dataset.phase = "last";
        if (g.ticked !== sec) { g.ticked = sec; lastSecondsTick(sec); }
      }
      later(loop, 100);
    };
    loop();
  };

  // Pause du chrono de Missions pendant qu'un espion propose sa réponse
  const pauseChrono = () => {
    if (!mgame.endsAt || mgame.paused || timeOver()) return;
    mgame.pausedLeft = Math.max(0, mgame.endsAt - Date.now());
    mgame.paused = true;
    clearTimers();
    const label = document.getElementById("chrono-label");
    if (label) label.textContent = tr("En pause", "Paused", "En pausa");
    syncMusic();
  };
  const resumeChrono = () => {
    if (!mgame.paused) return;
    mgame.paused = false;
    mgame.endsAt = Date.now() + mgame.pausedLeft;
  };

  // Animation plein écran (strike, mission trouvée), par-dessus l'appli
  const fx = (kind, icon, title, extra = "", ms = 1500) => new Promise((resolve) => {
    const el = document.createElement("div");
    el.className = `fx fx-${kind}`;
    el.setAttribute("role", "alert");
    el.innerHTML = `<div class="fx-icon">${ico(icon)}</div><p class="fx-title">${title}</p>${extra}`;
    document.body.appendChild(el);
    setTimeout(() => { el.classList.add("out"); setTimeout(() => { el.remove(); resolve(); }, 250); }, ms);
  });

  const finishM = (found) => {
    mgame.found = found;
    mgame.players.forEach((p) => {
      if (found && p.spy) addScore(p.name, 3);
      if (!found && !p.spy) addScore(p.name, 1);
    });
    recordStats(mgame.players.map((p) => [p.name, p.spy ? "m-espion" : "m-initie", p.spy === found]));
    // Missions se vit du côté des espions : leur victoire est la bonne nouvelle
    endJingle(found ? "good" : "evil");
    go("mEnd");
  };

  // L'espion dit sa réponse à voix haute ; les initiés appuient sur Trouvé ou Raté.
  // Les 3 ratés comptent pendant toute la manche, avant comme après la fin du chrono.
  let answering = false;
  const answerFlow = async (choice) => {
    if (answering) return;
    answering = true;
    try {
      if (choice === "found") {
        sfx("good");
        vibrate([80, 60, 80, 60, 240]);
        await fx("found", "check", tr("Trouvé !", "Found!", "¡Acertado!"),
          `<p class="fx-sub">${mgame.nb > 1 ? tr("Les espions gagnent", "The spies win", "Ganan los espías") : tr("L'espion gagne", "The spy wins", "Gana el espía")}</p>${confetti()}`, 1800);
        finishM(true);
        return;
      }
      if (choice === "miss") {
        mgame.strikes++;
        const lost = mgame.strikes >= MAX_STRIKES;
        sfx("bad");
        vibrate([250, 80, 250]);
        await fx("strike", "x", tr("Raté !", "Missed!", "¡Fallado!"),
          `<div class="fx-strikes">${Array.from({ length: MAX_STRIKES }, (_, i) => `<span class="${i < mgame.strikes ? "on" : ""} ${i === mgame.strikes - 1 ? "new" : ""}">${ico("x")}</span>`).join("")}</div>
          ${lost ? `<p class="fx-sub">${tr(`${MAX_STRIKES} réponses ratées : les initiés gagnent`, `${MAX_STRIKES} missed answers: the insiders win`, `${MAX_STRIKES} respuestas falladas: ganan los iniciados`)}</p>` : ""}`, lost ? 1900 : 1400);
        if (lost) { finishM(false); return; }
        mgame.newStrike = true;
      }
      // Raté ou Annuler : la manche reprend
      resumeChrono();
      if (screen === "mPlay") render();
      mgame.newStrike = false;
    } finally {
      answering = false;
    }
  };
  // Avant la fin du chrono : fenêtre de réponse, chrono en pause
  const proposeAnswer = async () => {
    if (answering) return;
    pauseChrono();
    const choice = await modal({
      title: mgame.nb > 1 ? tr("Les espions proposent", "The spies suggest", "Los espías proponen") : tr("L'espion propose", "The spy suggests", "El espía propone"),
      text: ANSWER_ASK() + `<br/><small>${triesLeft()} ${mgame.paused ? tr("Le chrono est en pause.", "The timer is paused.", "El cronómetro está en pausa.") : ""}</small>`,
      body: answerButtons(false),
      ok: tr("Annuler", "Cancel", "Cancelar"),
      quiet: true
    });
    await answerFlow(choice === "found" || choice === "miss" ? choice : "cancel");
  };

  // Espions gagnants : écran de fête ; mission restée secrète : écran d'échec, sans confettis
  screens.mEnd = () => `
    ${header(tr("Résultat", "Result", "Resultado"), "home")}
    ${mgame.found ? confetti() : ""}
    <main class="content">
      <div class="center">
        ${mgame.found ? heroIcon("agent", "civil") : heroIcon("x", "uc")}
        <h2 class="win">${mgame.found ? tr("Mission trouvée, les espions gagnent !", "Mission found, the spies win!", "¡Misión descubierta, ganan los espías!") : tr("La mission reste secrète, les initiés gagnent !", "The mission stays secret, the insiders win!", "¡La misión sigue en secreto, ganan los iniciados!")}</h2>
        <div class="secret mission small">${esc(mgame.rule)}</div>
        ${mgame.strikes ? `<p class="hint">${tr(`Réponses ratées : ${mgame.strikes} sur ${MAX_STRIKES}`, `Missed answers: ${mgame.strikes} of ${MAX_STRIKES}`, `Respuestas falladas: ${mgame.strikes} de ${MAX_STRIKES}`)}</p>` : ""}
      </div>
      <section class="panel">
        <ul class="list compact">
          ${mgame.players.map((p) => `
            <li>${avatar(p.name, "sm")}<span class="grow">${esc(p.name)}</span>
            ${p.spy ? `<span class="badge white">${tr("Espion", "Spy", "Espía")}</span>` : `<span class="badge civil">${tr("Initié", "Insider", "Iniciado")}</span>`}</li>`).join("")}
        </ul>
      </section>
      ${endFoot("m-begin")}
    </main>`;

  // ---------- Scores ----------
  const RESET_SCORES = () => tr("Remettre les scores à zéro", "Reset scores", "Poner los puntos a cero");
  // Scores de la partie en cours : joueurs de la partie, même à 0 point
  const sessionTable = () => {
    const names = players.slice();
    Object.keys(session).forEach((n) => { if (!names.some((p) => samePlayer(p, n))) names.push(n); });
    const rows = names.map((n) => [n, session[n] || 0]).sort((a, b) => b[1] - a[1]);
    return `
      <section class="panel">
        <h2>${tr("Scores de la partie", "Game scores", "Puntos de la partida")}</h2>
        <ul class="list compact">
          ${rows.map(([n, sc], i) => `<li><span class="num">${i + 1}</span>${avatar(n, "sm")}<span class="grow">${esc(n)}</span><strong>${sc}</strong></li>`).join("")}
        </ul>
      </section>`;
  };
  const NEW_ROUND = () => tr("Nouvelle manche", "New round", "Nueva ronda");
  const endFoot = (action) => `
    ${sessionTable()}
    <button class="btn primary big" data-action="${action}">${ico("redo")} ${NEW_ROUND()}</button>
    <button class="btn ghost" data-action="sheet-open">${ico("sliders")} ${CHANGE_SETTINGS()}</button>
    ${settingsSheet()}`;

  // Fenêtre glissante : les réglages de la prochaine manche, sans quitter la partie
  const SHEET_BODY = { ucEnd: () => ucBody(), iEnd: () => iBody(), mEnd: () => mBody() };
  const settingsSheet = () => {
    if (!sheetOpen || !SHEET_BODY[screen]) return "";
    const anim = sheetAnim;
    sheetAnim = false;
    return `
    <div class="sheet-backdrop ${anim ? "anim" : ""}" data-action="sheet-close"></div>
    <section class="sheet ${anim ? "anim" : ""}" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div class="sheet-grab" aria-hidden="true"><span></span></div>
      <h2 class="sheet-title" id="sheet-title">${tr("Réglages de la prochaine manche", "Settings for the next round", "Ajustes de la próxima ronda")}</h2>
      <div class="sheet-body">${SHEET_BODY[screen]().html}</div>
      <div class="sheet-foot">
        <button class="btn primary big" data-action="sheet-close">${ico("check")} ${tr("Valider", "Done", "Listo")}</button>
        <p class="hint">${tr("Puis appuie sur « Nouvelle manche ». Les scores de la partie sont gardés.", "Then tap “New round”. The game's scores are kept.", "Luego pulsa «Nueva ronda». Los puntos de la partida se conservan.")}</p>
      </div>
    </section>`;
  };
  const closeSheet = () => {
    const sh = $app.querySelector(".sheet");
    if (!sh) { sheetOpen = false; return; }
    sh.classList.add("closing");
    const bd = $app.querySelector(".sheet-backdrop");
    if (bd) bd.classList.add("closing");
    setTimeout(() => { sheetOpen = false; render(); }, 220);
  };

  const scoreTable = () => {
    const rows = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    if (!rows.length) return "";
    return `
      <section class="panel">
        <h2>Scores</h2>
        <ul class="list compact">
          ${rows.map(([n, s], i) => `<li><span class="num">${i + 1}</span><span class="grow">${esc(n)}</span><strong>${s}</strong></li>`).join("")}
        </ul>
      </section>`;
  };

  screens.scores = () => `
    ${header("Scores", "settings")}
    <main class="content">
      ${scoreTable() || `<p class="hint center">${tr("Pas encore de points. Jouez une partie !", "No points yet. Play a game!", "Aún no hay puntos. ¡Jugad una partida!")}</p>`}
      <p class="hint">${tr(`Couverture : agent gagnant +2, Incognito gagnant +6, agent double gagnant +10.<br/>
      Infiltration : agents gagnants +1, infiltré gagnant +3.<br/>
      Missions : espion qui trouve la mission +3, sinon chaque initié +1.`, `Cover: winning agent +2, winning Incognito +6, winning double agent +10.<br/>
      Infiltration: winning agents +1, winning infiltrator +3.<br/>
      Missions: spy who finds the mission +3, otherwise each insider +1.`, `Tapadera: agente ganador +2, Incógnito ganador +6, agente doble ganador +10.<br/>
      Infiltración: agentes ganadores +1, infiltrado ganador +3.<br/>
      Misiones: espía que adivina la misión +3, si no, cada iniciado +1.`)}</p>
      ${Object.keys(scores).length ? `<button class="btn ghost danger" data-action="reset-scores">${RESET_SCORES()}</button>` : ""}
    </main>`;

  // ---------- Répartition des rôles ----------
  const ROLES_TITLE = () => tr("Répartition des rôles", "Role rotation", "Reparto de roles");
  const fairName = (key) => ({
    random: tr("Hasard pur", "Pure chance", "Azar puro"),
    light: tr("Léger", "Light", "Ligero"),
    balanced: tr("Équilibré", "Balanced", "Equilibrado"),
    strict: tr("Strict", "Strict", "Estricto")
  }[key] || "");
  const fairDesc = (key) => ({
    random: tr("Chaque partie est un tirage indépendant : un joueur peut être imposteur plusieurs fois de suite, ou très longtemps jamais.",
      "Each game is an independent draw: a player can be impostor several times in a row, or not at all for a very long time.",
      "Cada partida es un sorteo independiente: un jugador puede ser impostor varias veces seguidas, o no serlo durante mucho tiempo."),
    light: tr("Ceux qui attendent depuis longtemps ont un peu plus de chances. Très peu prévisible.",
      "Players who have waited a long time get slightly better odds. Very unpredictable.",
      "Quien lleva tiempo esperando tiene algo más de posibilidades. Muy imprevisible."),
    balanced: tr("Les rôles tournent régulièrement, tout en restant au hasard. Recommandé.",
      "Roles rotate regularly while staying random. Recommended.",
      "Los roles van rotando con regularidad sin dejar de ser al azar. Recomendado."),
    strict: tr("Les rôles tournent beaucoup : attente courte, mais on devine un peu plus qui va l'avoir.",
      "Roles rotate a lot: short wait, but it gets a bit easier to guess who's next.",
      "Los roles rotan mucho: poca espera, pero es algo más fácil adivinar a quién le toca.")
  }[key]);
  screens.roles = () => {
    // Exemple chiffré avec les joueurs de la partie (5 s'il y en a trop peu)
    const nPlayers = players.length >= 3 ? players.length : 5;
    return `
    ${header(ROLES_TITLE(), "settings")}
    <main class="content">
      <p class="hint">${tr(
        "Choisis comment l'appli désigne les imposteurs, infiltrés et espions au fil des parties. Dans tous les cas, le tirage reste au hasard.",
        "Choose how the app picks impostors, infiltrators and spies over the games. In every case, the draw stays random.",
        "Elige cómo designa la app a los impostores, infiltrados y espías a lo largo de las partidas. En todos los casos, el sorteo sigue siendo al azar.")}</p>
      <div class="lang-list" role="radiogroup" aria-label="${ROLES_TITLE()}">
        ${Object.keys(FAIR_LEVELS).map((key) => {
          const w = maxWait(FAIR_LEVELS[key], nPlayers, 1);
          return `
          <button class="lang-option ${settings.fairLevel === key ? "selected" : ""}" data-action="fair-level" data-level="${key}" role="radio" aria-checked="${settings.fairLevel === key}">
            <span class="grow">${fairName(key)}<small>${fairDesc(key)}</small>
              <small class="fair-wait">${w === Infinity
                ? tr("Aucune attente maximale", "No maximum wait", "Sin espera máxima")
                : tr(`Attente maximale : ${w} parties (à ${nPlayers} joueurs, 1 rôle)`, `Maximum wait: ${w} games (${nPlayers} players, 1 role)`, `Espera máxima: ${w} partidas (${nPlayers} jugadores, 1 rol)`)}</small></span>
            ${settings.fairLevel === key ? ico("check") : ""}
          </button>`;
        }).join("")}
      </div>
      <section class="panel">
        <button class="switch-row" data-action="toggle" data-key="noRepeat" aria-pressed="${settings.noRepeat}">
          <span class="grow">${tr("Jamais deux fois de suite", "Never twice in a row", "Nunca dos veces seguidas")}<small>${tr(
            "Celui qui vient d'avoir un rôle spécial ne peut pas l'avoir à la partie suivante. Attention : tout le monde saura qu'il ne l'a pas.",
            "Whoever just had a special role can't get it in the next game. Note: everyone will know they don't have it.",
            "Quien acaba de tener un rol especial no puede tenerlo en la partida siguiente. Ojo: todos sabrán que no lo tiene.")}</small></span>
          <span class="switch"></span>
        </button>
      </section>
      <p class="hint">${tr(
        "Le suivi est fait séparément pour chaque jeu. Il ne concerne que les rôles spéciaux : imposteurs (agent double et Incognito), infiltrés et espions.",
        "Tracking is done separately for each game. It only concerns special roles: impostors (double agent and Incognito), infiltrators and spies.",
        "El seguimiento se hace por separado para cada juego. Solo afecta a los roles especiales: impostores (agente doble e Incógnito), infiltrados y espías.")}</p>
    </main>`;
  };

  // ---------- Statistiques ----------
  const pct = (won, played) => (played ? Math.round((won / played) * 100) : 0);
  screens.stats = () => {
    const rows = Object.entries(stats).map(([name, roles]) => {
      const all = Object.values(roles);
      return { name, roles, played: all.reduce((n, r) => n + r[0], 0), won: all.reduce((n, r) => n + r[1], 0) };
    }).sort((a, b) => b.won - a.won || pct(b.won, b.played) - pct(a.won, a.played) || a.name.localeCompare(b.name));
    return `
    ${header(tr("Statistiques", "Statistics", "Estadísticas"), "settings")}
    <main class="content">
      ${rows.length ? `
        <section class="panel">
          <ul class="list counters stats">
            ${rows.map((r, i) => `
              <li>
                <span class="num">${i + 1}</span>
                <span class="grow"><strong>${esc(r.name)}</strong>
                  <small>${tr(
                    `${r.played} partie${r.played > 1 ? "s" : ""} · ${r.won} victoire${r.won > 1 ? "s" : ""} (${pct(r.won, r.played)} %)`,
                    `${r.played} game${r.played !== 1 ? "s" : ""} · ${r.won} win${r.won !== 1 ? "s" : ""} (${pct(r.won, r.played)}%)`,
                    `${r.played} partida${r.played !== 1 ? "s" : ""} · ${r.won} victoria${r.won !== 1 ? "s" : ""} (${pct(r.won, r.played)} %)`)}</small>
                  ${STAT_GAMES().map(([gameName, roles]) => {
                    const parts = roles.filter(([k]) => r.roles[k]).map(([k, label]) => `${label} ${r.roles[k][1]}/${r.roles[k][0]}`);
                    return parts.length ? `<small class="stat-line">${gameName}${tr(" : ", ": ", ": ")}${parts.join(" · ")}</small>` : "";
                  }).join("")}
                </span>
                <span class="value">${pct(r.won, r.played)}${tr(" %", "%", " %")}</span>
              </li>`).join("")}
          </ul>
        </section>
        <p class="hint">${tr("Victoires / parties jouées dans chaque rôle.", "Wins / games played in each role.", "Victorias / partidas jugadas en cada rol.")}</p>
        <button class="btn ghost danger" data-action="reset-stats">${tr("Effacer les statistiques", "Erase the statistics", "Borrar las estadísticas")}</button>`
      : `<p class="hint center">${tr("Pas encore de statistiques. Jouez une partie !", "No statistics yet. Play a game!", "Aún no hay estadísticas. ¡Jugad una partida!")}</p>`}
    </main>`;
  };

  // ---------- Mes mots ----------

  const ADD = () => tr("Ajouter", "Add", "Añadir");
  const DELETE = () => tr("Supprimer", "Delete", "Borrar");
  screens.words = () => {
    const builtInCount = Object.values(wordPairs()).reduce((n, l) => n + l.length, 0);
    const total = allCategories().reduce((n, c) => n + categoryPairs(c).length, 0);
    return `
      ${header(tr("Mes mots", "My words", "Mis palabras"), "settings")}
      <main class="content">
        <section class="panel">
          <h2>${tr("Ajouter une paire", "Add a pair", "Añadir una pareja")}</h2>
          <form data-form="add-pair" class="stack">
            <input name="a" placeholder="${tr("Mot 1 (ex : Chat)", "Word 1 (e.g. Cat)", "Palabra 1 (ej.: Gato)")}" maxlength="40" autocomplete="off" />
            <input name="b" placeholder="${tr("Mot 2 (ex : Chien)", "Word 2 (e.g. Dog)", "Palabra 2 (ej.: Perro)")}" maxlength="40" autocomplete="off" />
            <button class="btn primary" type="submit">${ADD()}</button>
          </form>
          <p class="hint">${tr("Deux mots proches mais différents. L'appli choisit au hasard lequel sera celui des agents.", "Two similar but different words. The app randomly picks which one goes to the agents.", "Dos palabras parecidas pero distintas. La app elige al azar cuál será la de los agentes.")}</p>
        </section>
        <section class="panel">
          <h2>${tr("Mes paires", "My pairs", "Mis parejas")} <span class="count">${customPairs.length}</span></h2>
          ${customPairs.length ? `
            <ul class="list">
              ${customPairs.map((p, i) => `
                <li><span class="grow">${esc(p[0])} <span class="muted">/</span> ${esc(p[1])}</span>
                <button class="icon-btn sm danger" data-action="pair-del" data-i="${i}" aria-label="${DELETE()}">${ico("trash")}</button></li>`).join("")}
            </ul>` : `<p class="hint">${tr("Aucune paire perso pour l'instant.", "No custom pairs yet.", "Aún no tienes parejas propias.")}</p>`}
          <p class="hint">${tr(`+ ${builtInCount} paires déjà incluses dans l'appli.`, `+ ${builtInCount} pairs already included in the app.`, `+ ${builtInCount} parejas ya incluidas en la app.`)}</p>
        </section>
        <section class="panel">
          <h2>${tr("Mots en jeu", "Words in play", "Palabras en juego")}</h2>
          <p class="hint">${tr(
            `${pairsFor("all").length} paires cochées sur ${total}. Décoche celles que tu ne veux plus voir en partie.`,
            `${pairsFor("all").length} of ${total} pairs checked. Uncheck the ones you don't want in games anymore.`,
            `${pairsFor("all").length} de ${total} parejas marcadas. Desmarca las que ya no quieras ver en las partidas.`)}</p>
          <button class="btn primary" data-action="open-words">${tr("Voir et choisir les mots", "See and choose the words", "Ver y elegir las palabras")}</button>
        </section>
        ${backupBlock("pairs")}
      </main>`;
  };

  // ---------- Choisir les mots en jeu ----------
  const catCount = (c) => {
    const list = categoryPairs(c);
    return `${list.filter(isActive).length}/${list.length}`;
  };

  screens.wordList = () => `
    ${header(tr("Mots en jeu", "Words in play", "Palabras en juego"), wordListBack)}
    <main class="content">
      <p class="hint">${tr("Ouvre une catégorie et décoche les paires que tu ne veux pas. Elles ne sortiront plus en partie (tu peux les recocher quand tu veux).",
        "Open a category and uncheck the pairs you don't want. They won't come up in games anymore (you can check them again any time).",
        "Abre una categoría y desmarca las parejas que no quieras. Ya no saldrán en las partidas (puedes volver a marcarlas cuando quieras).")}</p>
      ${allCategories().map((c) => `
        <details class="cat" data-cat="${esc(c)}" ${openCats.has(c) ? "open" : ""}>
          <summary>
            <span class="grow">${esc(catLabel(c))}</span>
            <span class="count" data-count="${esc(c)}">${catCount(c)}</span>
            <span class="chev">${ico("chevron")}</span>
          </summary>
          <div class="cat-actions">
            ${allNone("cat-all", "cat-none", `data-cat="${esc(c)}"`)}
          </div>
          <ul class="list checks">
            ${categoryPairs(c).map((p) => `
              <li>
                <label>
                  <input type="checkbox" class="check-input" data-change="pair" data-id="${esc(pairId(p))}" data-cat="${esc(c)}" ${isActive(p) ? "checked" : ""} /><span class="tick">${ico("check")}</span>
                  <span class="grow">${esc(p[0])} <span class="muted">/</span> ${esc(p[1])}${drawBadge("words", pairId(p))}</span>
                </label>
              </li>`).join("")}
          </ul>
        </details>`).join("")}
      <button class="btn ghost" data-action="all-pairs-on">${CHECK_ALL_AGAIN()}</button>
    </main>`;

  const CHECK_ALL_AGAIN = () => tr("Tout recocher", "Check everything again", "Volver a marcar todo");

  // ---------- Mimes et règles : ajout et choix ----------
  const listCount = (k) => `${activeItems(k).length}/${listItems(k).length}`;

  screens.list = () => {
    const k = listKind;
    const L = LISTS[k];
    const l = lists[k];
    return `
      ${header(L.title, listBack)}
      <main class="content">
        <section class="panel">
          <h2>${ADD()}</h2>
          <form data-form="add-item" class="stack">
            ${L.pair ? `
              <input name="a" maxlength="80" autocomplete="off" placeholder="${esc(L.placeholder[0])}" />
              <input name="b" maxlength="80" autocomplete="off" placeholder="${esc(L.placeholder[1])}" />` : `
              <textarea name="m" rows="2" maxlength="140" placeholder="${esc(L.placeholder)}"></textarea>`}
            <button class="btn primary" type="submit">${ADD()}</button>
          </form>
        </section>
        <section class="panel">
          <h2>${tr("En jeu", "In play", "En juego")} <span class="count" id="list-count">${listCount(k)}</span></h2>
          <p class="hint">${tr("Décoche ce que tu ne veux pas voir en partie.", "Uncheck what you don't want in games.", "Desmarca lo que no quieras ver en las partidas.")}</p>
          <div class="cat-actions flat">
            ${allNone("list-all", "list-none")}
          </div>
          <ul class="list checks">
            ${listItems(k).map((t) => {
              const i = l.custom.indexOf(t);
              return `
                <li>
                  <label>
                    <input type="checkbox" class="check-input" data-change="item" data-id="${esc(itemId(t))}" ${l.disabled.has(itemId(t)) ? "" : "checked"} /><span class="tick">${ico("check")}</span>
                    <span class="grow">${itemLabel(t)}${i >= 0 ? ` <span class="tag">${tr("perso", "custom", "propia")}</span>` : ""}${drawBadge(k, itemId(t))}</span>
                  </label>
                  ${i >= 0 ? `<button class="icon-btn sm danger" data-action="item-del" data-i="${i}" aria-label="${DELETE()}">${ico("trash")}</button>` : ""}
                </li>`;
            }).join("")}
          </ul>
        </section>
        ${backupBlock(k)}
      </main>`;
  };

  const backupBlock = (kind) => `
    <section class="panel">
      <h2>${tr("Sauvegarde", "Backup", "Copia de seguridad")}</h2>
      <p class="hint">${tr("Tes ajouts sont gardés sur ce téléphone. Pour les sauvegarder ou les transférer, copie le code ci-dessous, puis colle-le sur l'autre appareil.",
        "Your additions are kept on this phone. To back them up or transfer them, copy the code below, then paste it on the other device.",
        "Lo que añades se guarda en este teléfono. Para guardarlo o pasarlo a otro aparato, copia el código de abajo y pégalo en el otro aparato.")}</p>
      <div class="row two">
        <button class="btn ghost" data-action="export" data-kind="${kind}">${tr("Copier le code", "Copy the code", "Copiar el código")}</button>
        <button class="btn ghost" data-action="import" data-kind="${kind}">${tr("Coller un code", "Paste a code", "Pegar un código")}</button>
      </div>
    </section>`;

  // ---------- Soutenir l'appli ----------
  // Lien de don réglé dans js/config.js ; sans lien, l'écran n'apparaît pas
  const donateUrl = () => {
    const url = ((window.APP_CONFIG || {}).donateUrl || "").trim();
    return /^https:\/\//.test(url) ? url : "";
  };
  const openExternal = (url) => {
    if (window.AndroidBridge && window.AndroidBridge.openUrl) window.AndroidBridge.openUrl(url);
    else if (url.startsWith("mailto:")) window.location.href = url;
    else window.open(url, "_blank", "noopener");
  };

  // ---------- Idée ou bug ? ----------
  // Adresse réglée dans js/config.js ; sans adresse, l'écran n'apparaît pas
  const feedbackEmail = () => {
    const mail = ((window.APP_CONFIG || {}).feedbackEmail || "").trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) ? mail : "";
  };
  const appInfo = () => {
    try {
      if (window.AndroidBridge && window.AndroidBridge.appInfo) return window.AndroidBridge.appInfo();
    } catch (e) { /* ignoré */ }
    return navigator.userAgent;
  };
  const FEEDBACK = {
    idea: {
      subject: () => tr("!ncognito – Idée", "!ncognito – Idea", "!ncognito – Idea"),
      body: () => tr("Mon idée (nouveau jeu, catégorie de mots, réglage…) :\n\n\n", "My idea (new game, word category, setting…):\n\n\n", "Mi idea (nuevo juego, categoría de palabras, ajuste…):\n\n\n")
    },
    bug: {
      subject: () => "!ncognito – Bug",
      body: () => tr("Ce qui s'est passé :\n\n\nCe que j'attendais :\n\n\nJeu et écran concernés :\n\n\n",
        "What happened:\n\n\nWhat I expected:\n\n\nGame and screen concerned:\n\n\n",
        "Qué ha pasado:\n\n\nQué esperaba:\n\n\nJuego y pantalla afectados:\n\n\n")
        + `---\n${appInfo()}\n`
    }
  };
  const sendFeedback = (kind) => {
    const f = FEEDBACK[kind];
    const mail = feedbackEmail();
    if (!f || !mail) return;
    openExternal(`mailto:${mail}?subject=${encodeURIComponent(f.subject())}&body=${encodeURIComponent(f.body())}`);
  };

  screens.feedback = () => `
    ${header(tr("Idée ou bug ?", "Idea or bug?", "¿Idea o error?"), "settings")}
    <main class="content center">
      ${heroIcon("mail")}
      <h2 class="win">${tr("Ton avis compte", "Your feedback matters", "Tu opinión cuenta")}</h2>
      <p class="lead">${tr("Une idée de jeu, de catégorie de mots, ou quelque chose qui ne marche pas ? Écris-moi, je lis tout.", "An idea for a game or a word category, or something that doesn't work? Write to me, I read everything.", "¿Una idea de juego o de categoría de palabras, o algo que no funciona? Escríbeme, lo leo todo.")}</p>
      <button class="btn primary big" data-action="feedback" data-kind="idea">${ico("sparkles")} ${tr("Proposer une idée", "Suggest an idea", "Proponer una idea")}</button>
      <button class="btn ghost big" data-action="feedback" data-kind="bug">${ico("help")} ${tr("Signaler un bug", "Report a bug", "Informar de un error")}</button>
      <p class="hint">${tr("Ton appli mail s'ouvre avec un message prêt à compléter. Pour un bug, la version de l'appli et le modèle du téléphone sont ajoutés pour m'aider à le corriger.",
        "Your mail app opens with a message ready to complete. For a bug, the app version and phone model are added to help me fix it.",
        "Se abre tu app de correo con un mensaje listo para completar. Para un error, se añaden la versión de la app y el modelo del teléfono para ayudarme a corregirlo.")}</p>
    </main>`;

  screens.support = () => `
    ${header(tr("Soutenir l'appli", "Support the app", "Apoya la app"), supportBack)}
    <main class="content center">
      ${heroIcon("heart", "uc")}
      <h2 class="win">${tr("Merci de jouer à !ncognito", "Thanks for playing !ncognito", "Gracias por jugar a !ncognito")}</h2>
      <p class="lead">${tr("L'appli est gratuite. Si elle vous a fait passer de bonnes soirées, vous pouvez offrir un café au développeur.", "The app is free. If it gave you some great evenings, you can buy the developer a coffee.", "La app es gratuita. Si os ha hecho pasar buenas noches, podéis invitar a un café al desarrollador.")}</p>
      <button class="btn primary big" data-action="donate">${ico("heart")} ${tr("Faire un don", "Make a donation", "Hacer un donativo")}</button>
      <p class="hint">${tr("Paiement sécurisé via Ko-fi, par carte bancaire ou PayPal, sans créer de compte. Le don est libre et ne débloque rien : toute l'appli reste accessible à tout le monde.",
        "Secure payment via Ko-fi, by card or PayPal, with no account needed. Donations are optional and unlock nothing: the whole app stays available to everyone.",
        "Pago seguro con Ko-fi, con tarjeta o PayPal, sin crear una cuenta. El donativo es libre y no desbloquea nada: toda la app sigue disponible para todo el mundo.")}</p>
    </main>`;

  // ---------- Paramètres ----------
  const RESET = () => tr("Remettre à zéro", "Reset", "Poner a cero");
  // Paramètres : menu de tout ce qui n'est pas un jeu
  screens.settings = () => `
    ${header(tr("Paramètres", "Settings", "Ajustes"))}
    <main class="content">
      <h2 class="group-title">${tr("Contenu des jeux", "Game content", "Contenido de los juegos")}</h2>
      <nav class="group" aria-label="${tr("Contenu des jeux", "Game content", "Contenido de los juegos")}">
        ${rowLink("book", tr("Mots", "Words", "Palabras"), 'data-go="words"', String(pairsFor("all").length))}
        ${rowLink("smile", LISTS.mimes.title, 'data-action="open-list" data-kind="mimes"', String(activeItems("mimes").length))}
        ${rowLink("pairs", LISTS.mimePairs.title, 'data-action="open-list" data-kind="mimePairs"', String(activeItems("mimePairs").length))}
        ${rowLink("list", LISTS.rules.title, 'data-action="open-list" data-kind="rules"', String(activeItems("rules").length))}
      </nav>

      <h2 class="group-title">${tr("Partie", "Game", "Partida")}</h2>
      <nav class="group" aria-label="${tr("Partie", "Game", "Partida")}">
        ${rowLink("users", tr("Liste des joueurs", "Player list", "Lista de jugadores"), 'data-action="open-roster"', String(roster.length))}
        ${rowLink("award", "Scores", 'data-go="scores"')}
        ${rowLink("chart", tr("Statistiques", "Statistics", "Estadísticas"), 'data-go="stats"')}
        ${rowLink("timer", tr("Compteur de tirages", "Draw counter", "Contador de sorteos"), 'data-go="draws"')}
        ${rowLink("redo", ROLES_TITLE(), 'data-go="roles"', esc(fairName(settings.fairLevel)))}
        ${rowLink("help", tr("Comment jouer", "How to play", "Cómo jugar"), 'data-go="help"')}
      </nav>

      <h2 class="group-title">${tr("Apparence", "Appearance", "Apariencia")}</h2>
      <nav class="group" aria-label="${tr("Apparence", "Appearance", "Apariencia")}">
        ${rowLink("globe", `${LANG_TITLE}<small>${esc(langName())}</small>`, 'data-action="pick-lang"')}
        ${rowLink("contrast", tr("Thème", "Theme", "Tema"), 'data-go="themes"', esc(themeText(THEMES[settings.theme], "name")))}
      </nav>

      <h2 class="group-title">${tr("Son", "Sound", "Sonido")}</h2>
      <section class="panel">
        <button class="switch-row" data-action="toggle" data-key="music" aria-pressed="${settings.music}">
          <span class="grow">${MUSIC_LABEL()}<small>${tr("Dans les menus et pendant les chronos", "In menus and during timers", "En los menús y durante los cronómetros")}</small></span>
          <span class="switch"></span>
        </button>
        <button class="switch-row" data-action="toggle" data-key="sfx" aria-pressed="${settings.sfx}">
          <span class="grow">${tr("Effets sonores", "Sound effects", "Efectos de sonido")}<small>${tr("Les bips du jeu (mime, 5 dernières secondes) restent actifs", "Game beeps (mime, last 5 seconds) stay on", "Los pitidos del juego (mímica, últimos 5 segundos) siguen activos")}</small></span>
          <span class="switch"></span>
        </button>
      </section>

      <h2 class="group-title">${tr("À propos", "About", "Acerca de")}</h2>
      <nav class="group" aria-label="${tr("À propos", "About", "Acerca de")}">
        ${feedbackEmail() ? rowLink("mail", tr("Idée ou bug ?", "Idea or bug?", "¿Idea o error?"), 'data-go="feedback"') : ""}
        ${donateUrl() ? rowLink("heart", tr("Soutenir l'appli", "Support the app", "Apoya la app"), 'data-go="support"') : ""}
        ${rowLink("shield", tr("Confidentialité", "Privacy", "Privacidad"), 'data-go="privacy"')}
      </nav>
    </main>`;

  // ---------- Compteur de tirages ----------
  screens.draws = () => `
    ${header(tr("Compteur de tirages", "Draw counter", "Contador de sorteos"), "settings")}
    <main class="content">
      <section class="panel">
        <p class="hint">${tr("L'appli compte combien de fois chaque mot, mime ou mission est sorti sur ce téléphone, et tire en priorité ceux qui sont le moins sortis. Le nombre de sorties s'affiche (×2, ×3…) dans les listes.",
          "The app counts how many times each word, mime or mission has come up on this phone, and picks the least drawn ones first. The count is shown (×2, ×3…) in the lists.",
          "La app cuenta cuántas veces ha salido cada palabra, mímica o misión en este teléfono, y saca primero las que menos han salido. El número de veces se muestra (×2, ×3…) en las listas.")}</p>
        <ul class="list counters">
          ${counters().map(([k, label]) => {
            const ids = counterIds(k);
            const out = ids.filter((id) => drawCount(k, id) > 0).length;
            const draws = ids.reduce((n, id) => n + drawCount(k, id), 0);
            return `
              <li>
                <span class="grow">${label}<small>${tr(
                  `${out} sur ${ids.length} déjà sortis · ${draws} tirage${draws > 1 ? "s" : ""}`,
                  `${out} of ${ids.length} already drawn · ${draws} draw${draws !== 1 ? "s" : ""}`,
                  `${out} de ${ids.length} ya salidas · ${draws} sorteo${draws !== 1 ? "s" : ""}`)}</small></span>
                <button class="btn small ghost" data-action="reset-draws" data-kind="${k}" ${draws ? "" : "disabled"}>${RESET()}</button>
              </li>`;
          }).join("")}
        </ul>
        <button class="btn ghost danger" data-action="reset-draws" data-kind="all">${tr("Tout remettre à zéro", "Reset everything", "Poner todo a cero")}</button>
      </section>
    </main>`;

  // ---------- Confidentialité ----------
  // En anglais ou en espagnol, privacyUrlEn / privacyUrlEs si elle est réglée, sinon la page française

  const privacyUrl = () => {
    const config = window.APP_CONFIG || {};
    const url = ((lang === "en" && config.privacyUrlEn) || (lang === "es" && config.privacyUrlEs) || config.privacyUrl || "").trim();
    return /^https:\/\//.test(url) ? url : "";
  };
  screens.privacy = () => {
    const p = content("PRIVACY") || { sections: [] };
    return `
    ${header(tr("Confidentialité", "Privacy", "Privacidad"), "settings")}
    <main class="content rules">
      ${p.sections.map((sec) => `
        <section class="panel">
          <h2>${esc(sec.title)}</h2>
          ${sec.html}
        </section>`).join("")}
      <p class="hint">${tr("Dernière mise à jour :", "Last updated:", "Última actualización:")} ${esc(p.updated || "")}</p>
      ${privacyUrl() ? `<button class="btn ghost" data-action="privacy-online">${tr("Lire la version en ligne", "Read the online version", "Leer la versión en línea")}</button>` : ""}
    </main>`;
  };

  // ---------- Apparence ----------
  screens.themes = () => `
    ${header(tr("Apparence", "Appearance", "Apariencia"), "settings")}
    <main class="content">
      <p class="hint">${tr("Tous les thèmes respectent les contrastes recommandés pour une bonne lisibilité.", "All themes meet the recommended contrast levels for good readability.", "Todos los temas respetan los contrastes recomendados para una buena legibilidad.")}</p>
      <div class="theme-grid" role="radiogroup" aria-label="${tr("Thème", "Theme", "Tema")}">
        ${Object.entries(THEMES).map(([key, t]) => `
          <button class="theme-card ${settings.theme === key ? "selected" : ""}" data-action="theme" data-theme="${resolvedTheme(key)}" data-key="${key}" role="radio" aria-checked="${settings.theme === key}">
            <span class="theme-preview ${t.auto ? "auto" : ""}">
              <span class="sw bg"></span><span class="sw surface"></span><span class="sw accent"></span>
              <span class="sw civil"></span><span class="sw uc"></span>
            </span>
            <span><strong>${themeText(t, "name")}</strong><small>${themeText(t, "desc")}</small></span>

            ${settings.theme === key ? `<span class="check">${ico("check")}</span>` : ""}
          </button>`).join("")}
      </div>
    </main>`;

  // ---------- Comment jouer ----------
  screens.help = () => `
    ${header(tr("Comment jouer", "How to play", "Cómo jugar"), "settings")}
    <main class="content rules">
      <section class="panel">
        <h2>${ico("chat")} ${tr("Couverture", "Cover", "Tapadera")}</h2>
        ${tr(`
        <p>Les <strong>agents</strong> reçoivent tous le même mot. L'<strong>agent double</strong> reçoit un mot proche (mais ne sait pas qu'il est agent double !). L'<strong>Incognito</strong> n'a aucun mot : il doit se fondre parmi les autres.</p>
        <p>À chaque tour, chacun dit <strong>un seul mot</strong> pour décrire son mot secret, puis tout le monde vote pour éliminer un suspect.</p>
        <p>Si l'Incognito est éliminé, il peut tenter de trouver le mot des agents : s'il trouve, il gagne seul !</p>
        <p>Les agents gagnent quand tous les imposteurs sont éliminés. Les imposteurs gagnent s'il ne reste plus qu'un agent.</p>`, `
        <p>The <strong>agents</strong> all get the same word. The <strong>double agent</strong> gets a similar word (but doesn't know they are the double agent!). The <strong>Incognito</strong> has no word at all: they must blend in with the others.</p>
        <p>Each round, everyone says <strong>a single word</strong> to describe their secret word, then everyone votes to eliminate a suspect.</p>
        <p>If the Incognito is eliminated, they can try to find the agents' word: if they get it, they win alone!</p>
        <p>The agents win when all the impostors are eliminated. The impostors win if only one agent is left.</p>`, `
        <p>Los <strong>agentes</strong> reciben todos la misma palabra. El <strong>agente doble</strong> recibe una palabra parecida (¡pero no sabe que es el agente doble!). El <strong>Incógnito</strong> no tiene ninguna palabra: debe pasar desapercibido entre los demás.</p>
        <p>En cada ronda, cada uno dice <strong>una sola palabra</strong> para describir su palabra secreta y luego todos votan para eliminar a un sospechoso.</p>
        <p>Si el Incógnito queda eliminado, puede intentar adivinar la palabra de los agentes: ¡si acierta, gana él solo!</p>
        <p>Los agentes ganan cuando todos los impostores están eliminados. Los impostores ganan si solo queda un agente.</p>`)}
      </section>
      <section class="panel">
        <h2>${ico("zap")} ${INFILTRATION()}</h2>
        ${tr(`
        <p>Les <strong>agents</strong> reçoivent tous le même mime (ex : « fais du surf »). Les <strong>infiltrés</strong> n'ont rien.</p>
        <p>Posez le téléphone au milieu et appuyez sur <strong>Prêt</strong>. Après le compte à rebours, au <strong>bip</strong>, tout le monde mime en même temps jusqu'au bip de fin (15 secondes par défaut). Les infiltrés doivent copier les autres très vite.</p>
        <p>Ensuite, votez pour éliminer les infiltrés un par un. Si vous éliminez trop d'agents par erreur (1 à 4-5 joueurs, 2 à partir de 6, réglable), les infiltrés gagnent. Vous pouvez refaire le mime entre deux votes.</p>
        <p><strong>Mode agent double</strong> (option) : les infiltrés reçoivent un mime proche de celui des agents (ex : guitare / violon) et ne savent pas qu'ils sont infiltrés.</p>`, `
        <p>The <strong>agents</strong> all get the same mime (e.g. “go surfing”). The <strong>infiltrators</strong> get nothing.</p>
        <p>Put the phone in the middle and tap <strong>Ready</strong>. After the countdown, at the <strong>beep</strong>, everyone mimes at the same time until the end beep (15 seconds by default). The infiltrators must copy the others very quickly.</p>
        <p>Then vote to eliminate the infiltrators one by one. If you eliminate too many agents by mistake (1 with 4-5 players, 2 from 6 players, adjustable), the infiltrators win. You can redo the mime between two votes.</p>
        <p><strong>Double agent mode</strong> (option): the infiltrators get a mime similar to the agents' one (e.g. guitar / violin) and don't know they are infiltrators.</p>`, `
        <p>Los <strong>agentes</strong> reciben todos la misma mímica (ej.: «haz surf»). Los <strong>infiltrados</strong> no reciben nada.</p>
        <p>Poned el teléfono en el centro y pulsad <strong>Listos</strong>. Tras la cuenta atrás, al <strong>pitido</strong>, todos hacen la mímica a la vez hasta el pitido final (15 segundos por defecto). Los infiltrados deben copiar a los demás muy rápido.</p>
        <p>Después, votad para eliminar a los infiltrados uno a uno. Si elimináis a demasiados agentes por error (1 con 4-5 jugadores, 2 a partir de 6, ajustable), ganan los infiltrados. Podéis repetir la mímica entre dos votaciones.</p>
        <p><strong>Modo agente doble</strong> (opción): los infiltrados reciben una mímica parecida a la de los agentes (ej.: guitarra / violín) y no saben que son infiltrados.</p>`)}
      </section>
      <section class="panel">
        <h2>${ico("doc")} ${MISSIONS()}</h2>
        ${tr(`
        <p>Les <strong>initiés</strong> reçoivent tous la même mission secrète (ex : garder ses mains sur la table pour parler) et la respectent pendant toute la manche. Les <strong>espions</strong> ne la connaissent pas.</p>
        <p>Posez le téléphone au milieu et appuyez sur <strong>Prêt</strong> pour lancer le chrono. Discutez normalement : les espions posent des questions et observent.</p>
        <p>Quand un espion pense avoir trouvé, il appuie sur <strong>Proposer une réponse</strong> et la dit à voix haute ; les initiés appuient sur <strong>Trouvé</strong> ou <strong>Raté</strong>. Le chrono se met en pause pendant la réponse. Au <strong>3e raté</strong>, les espions perdent : quand le temps est écoulé, ils peuvent encore proposer des réponses jusqu'à leur 3e raté.</p>
        <p>Quand un initié ne respecte pas la mission, lui-même ou les autres joueurs doivent le dire : il est <strong>éliminé de la manche</strong>.</p>`, `
        <p>The <strong>insiders</strong> all get the same secret mission (e.g. keep your hands on the table when you speak) and follow it during the whole round. The <strong>spies</strong> don't know it.</p>
        <p>Put the phone in the middle and tap <strong>Ready</strong> to start the timer. Talk normally: the spies ask questions and watch.</p>
        <p>When a spy thinks they've got it, they tap <strong>Suggest an answer</strong> and say it out loud; the insiders tap <strong>Found</strong> or <strong>Missed</strong>. The timer pauses during the answer. On the <strong>3rd miss</strong>, the spies lose: once time is up, they can keep suggesting answers until their 3rd miss.</p>
        <p>When an insider breaks the mission, they or the other players must say so: that player is <strong>out of the round</strong>.</p>`, `
        <p>Los <strong>iniciados</strong> reciben todos la misma misión secreta (ej.: mantener las manos sobre la mesa al hablar) y la respetan durante toda la ronda. Los <strong>espías</strong> no la conocen.</p>
        <p>Poned el teléfono en el centro y pulsad <strong>Listos</strong> para lanzar el cronómetro. Hablad con normalidad: los espías hacen preguntas y observan.</p>
        <p>Cuando un espía cree haberla encontrado, pulsa <strong>Proponer una respuesta</strong> y la dice en voz alta; los iniciados pulsan <strong>Acertado</strong> o <strong>Fallado</strong>. El cronómetro se pausa durante la respuesta. Al <strong>3.er fallo</strong>, los espías pierden: cuando se acaba el tiempo, aún pueden proponer respuestas hasta su 3.er fallo.</p>
        <p>Cuando un iniciado no respeta la misión, él mismo o los demás jugadores deben decirlo: queda <strong>eliminado de la ronda</strong>.</p>`)}
      </section>
    </main>`;

  // ============================================================
  //  RENDU & ÉVÉNEMENTS
  // ============================================================
  const render = () => {
    // Chaque jeu a sa couleur (voir [data-game] dans style.css)
    const g = /^(uc|i|m)[A-Z]/.exec(screen);
    if (g) document.documentElement.dataset.game = g[1];
    else delete document.documentElement.dataset.game;
    const sb = $app.querySelector(".sheet-body");
    const sheetScroll = sb ? sb.scrollTop : 0;
    $app.innerHTML = (screens[screen] || screens.home)();
    const sb2 = $app.querySelector(".sheet-body");
    if (sb2) sb2.scrollTop = sheetScroll;
    document.body.classList.toggle("sheet-on", !!sb2);
    syncMusic();
    if (screen === "mPlay") startTimer(mgame, () => { if (!mgame.overShown) { mgame.overShown = true; render(); } });
    if (screen === "ucPlay") startTimer(game);
    keepAwake(IN_GAME.includes(screen));
    if (screen === "iAction") runAction();
  };

  const exportData = (kind) => {
    const data = kind === "pairs" ? customPairs : lists[kind].custom;
    const text = JSON.stringify(data);
    const show = () => modal({ title: tr("Ton code", "Your code", "Tu código"), text: tr("Copie ce code et garde-le dans tes notes.", "Copy this code and keep it in your notes.", "Copia este código y guárdalo en tus notas."), input: text, ok: tr("Fermer", "Close", "Cerrar") });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => notify(tr("Code copié", "Code copied", "Código copiado"), tr("Colle-le dans tes notes ou envoie-le-toi pour le garder.", "Paste it in your notes or send it to yourself to keep it.", "Pégalo en tus notas o envíatelo para guardarlo.")),
        show
      );
    } else {
      show();
    }
  };

  const importData = async (kind) => {
    const text = await modal({ title: tr("Coller un code", "Paste a code", "Pegar un código"), text: tr("Colle ici un code copié depuis l'appli.", "Paste here a code copied from the app.", "Pega aquí un código copiado desde la app."), input: "", ok: tr("Importer", "Import", "Importar"), cancel: tr("Annuler", "Cancel", "Cancelar") });
    if (!text) return;
    try {
      const data = JSON.parse(text);
      if (!Array.isArray(data)) throw new Error();
      let added = 0;
      if (kind === "pairs") {
        const known = new Set(customPairs.map((p) => normalize(p[0]) + "|" + normalize(p[1])));
        data.forEach((p) => {
          if (Array.isArray(p) && p.length === 2 && p[0] && p[1]) {
            const k = normalize(p[0]) + "|" + normalize(p[1]);
            if (!known.has(k)) { customPairs.push([String(p[0]), String(p[1])]); known.add(k); added++; }
          }
        });
        store.set("customPairs", customPairs);
      } else {
        const custom = lists[kind].custom;
        const known = new Set(listItems(kind).map(itemId));
        data.forEach((m) => {
          const ok = LISTS[kind].pair
            ? Array.isArray(m) && m.length === 2 && m[0] && m[1]
            : typeof m === "string" && m.trim();
          if (!ok) return;
          const item = LISTS[kind].pair ? [String(m[0]).trim(), String(m[1]).trim()] : m.trim();
          if (!known.has(itemId(item))) { custom.push(item); known.add(itemId(item)); added++; }
        });
        saveList(kind);
      }
      render();
      notify(tr("Import terminé", "Import complete", "Importación terminada"), tr(
        `${added} élément${added > 1 ? "s" : ""} ajouté${added > 1 ? "s" : ""}.`,
        `${added} item${added !== 1 ? "s" : ""} added.`,
        `${added} elemento${added !== 1 ? "s" : ""} añadido${added !== 1 ? "s" : ""}.`));
    } catch (e) {
      notify(tr("Code invalide", "Invalid code", "Código no válido"), tr("Vérifie que tu as bien copié tout le code.", "Make sure you copied the whole code.", "Comprueba que has copiado el código entero."));
    }
  };

  const askEliminate = (name) => ask(tr(`Éliminer ${name} ?`, `Eliminate ${name}?`, `¿Eliminar a ${name}?`),
    tr("Son rôle sera révélé à tout le monde.", "Their role will be revealed to everyone.", "Su rol se revelará a todos."), tr("Éliminer", "Eliminate", "Eliminar"), { danger: true });

  const startRoundTimer = () => {
    game.duration = settings.ucTimer * 60000;
    game.endsAt = settings.ucTimer > 0 ? Date.now() + game.duration : null;
    game.rang = false;
    game.ticked = null;
  };

  const actions = {
    "start-uc": () => go("ucSetup"),
    "open-words": () => { wordListBack = screen; go("wordList"); },
    "sheet-open": () => { sheetOpen = true; sheetAnim = true; render(); },
    "sheet-close": () => closeSheet(),
    "open-list": (el) => { listKind = el.dataset.kind; listBack = screen; go("list"); },
    "player-del": (el) => { players.splice(+el.dataset.i, 1); savePlayers(); render(); },
    "feedback": (el) => sendFeedback(el.dataset.kind),
    "privacy-online": () => { const url = privacyUrl(); if (url) openExternal(url); },
    "donate": () => { const url = donateUrl(); if (url) openExternal(url); },
    "open-roster": () => { rosterBack = screen; go("roster"); },
    "roster-all": () => {
      roster.forEach((name) => { if (!inGame(name)) players.push(name); });
      savePlayers();
      render();
    },
    "roster-none": () => { players = []; savePlayers(); render(); },
    "player-edit": (el) => renamePlayer(players[+el.dataset.i]),
    "roster-edit": (el) => renamePlayer(rosterView()[+el.dataset.i]),
    "roster-del": async (el) => {
      const name = rosterView()[+el.dataset.i];
      if (!(await ask(tr(`Supprimer ${name} ?`, `Delete ${name}?`, `¿Borrar a ${name}?`), tr("Ce prénom sera retiré de la liste et de la partie.", "This name will be removed from the list and from the game.", "Este nombre se quitará de la lista y de la partida."), DELETE(), { danger: true }))) return;
      roster = roster.filter((r) => !samePlayer(r, name));
      players = players.filter((p) => !samePlayer(p, name));
      savePlayers();
      render();
    },
    "toggle": (el) => {
      settings[el.dataset.key] = !settings[el.dataset.key];
      saveSettings();
      render();
    },
    "toggle-music": () => { settings.music = !settings.music; saveSettings(); render(); },
    "quick-player": () => {
      players.push(quickName());
      savePlayers();
      sfx("pop");
      render();
    },
    "step": (el) => {
      settings[el.dataset.key] += +el.dataset.d;
      saveSettings();
      render();
    },

    "uc-begin": startUndercover,
    "uc-reveal": () => { game.revealed = true; vibrate(30); sfx("reveal"); render(); },
    "uc-next": () => {
      game.revealed = false;
      if (game.revealIndex < game.players.length - 1) { game.revealIndex++; render(); }
      else { startRoundTimer(); go("ucPlay"); }
    },
    "uc-peek": (el) => { game.peek = el.dataset.name; go("ucPeekShow"); },
    "uc-eliminate": async (el) => {
      const p = game.players.find((x) => x.name === el.dataset.name);
      if (!(await askEliminate(p.name))) return;
      p.alive = false;
      // Comme dans Infiltration : son positif si c'est un imposteur (agent double
      // ou Incognito), négatif si c'est un agent
      const impostor = p.role !== "civil";
      sfx(impostor ? "good" : "bad");
      vibrate(impostor ? 60 : [200, 100, 200]);
      game.eliminated = p;
      game.whiteGuessed = false;
      game.whiteGuess = "";
      go("ucEliminated");
    },
    "uc-continue": () => {
      const end = checkUcEnd();
      if (end) { finishUc(end); return; }
      game.round++;
      if (game.starter === game.eliminated.name) game.starter = pickStarter();
      startRoundTimer();
      go("ucPlay");
    },
    "i-begin": startInfiltres,
    "i-reveal": () => { igame.revealed = true; vibrate(30); sfx("reveal"); render(); },
    "i-next": () => {
      igame.revealed = false;
      if (igame.revealIndex < igame.players.length - 1) { igame.revealIndex++; render(); }
      else go("iReady");
    },
    "i-ready": () => { beep(660, 0.01); go("iAction"); },
    "i-eliminate": async (el) => {
      const p = igame.players.find((x) => x.name === el.dataset.name);
      if (!(await askEliminate(p.name))) return;
      p.alive = false;
      igame.eliminated = p;
      if (!p.infiltre) igame.mistakes++;
      vibrate(p.infiltre ? 60 : [200, 100, 200]);
      sfx(p.infiltre ? "good" : "bad");
      go("iEliminated");
    },
    "i-continue": () => {
      const end = checkIEnd();
      if (end) finishI(end);
      else go("iVote");
    },
    "i-redo": async () => {
      if (await ask(tr("Refaire le mime ?", "Redo the mime?", "¿Repetir la mímica?"),
        tr("Tout le monde refait le même mime, avec un nouveau chrono.", "Everyone does the same mime again, with a new timer.", "Todos repiten la misma mímica, con un cronómetro nuevo."),
        tr("Refaire le mime", "Redo the mime", "Repetir la mímica"))) go("iReady");
    },
    "m-begin": startMission,
    "m-reveal": () => { mgame.revealed = true; vibrate(30); sfx("reveal"); render(); },
    "m-next": () => {
      mgame.revealed = false;
      if (mgame.revealIndex < mgame.players.length - 1) { mgame.revealIndex++; render(); }
      else go("mReady");
    },
    // Le chrono part à l'appui sur « Prêt »
    "m-ready": () => {
      mgame.duration = settings.timer * 60000;
      mgame.endsAt = settings.timer > 0 ? Date.now() + mgame.duration : null;
      beep(1046, 0.5);
      vibrate(300);
      go("mPlay");
    },
    "m-propose": () => proposeAnswer(),
    "m-answer": (el) => answerFlow(el.dataset.choice),

    "reset-stats": async () => {
      if (await ask(tr("Effacer les statistiques ?", "Erase the statistics?", "¿Borrar las estadísticas?"),
        tr("Toutes les parties enregistrées seront oubliées.", "All recorded games will be forgotten.", "Se olvidarán todas las partidas registradas."),
        tr("Effacer", "Erase", "Borrar"), { danger: true })) {
        stats = {};
        store.set("stats", stats);
        render();
      }
    },
    "reset-scores": async () => {
      if (await ask(tr("Remettre les scores à zéro ?", "Reset the scores?", "¿Poner los puntos a cero?"), tr("Tous les points seront effacés.", "All points will be erased.", "Se borrarán todos los puntos."), tr("Effacer", "Erase", "Borrar"), { danger: true })) {
        scores = {};
        saveScores();
        render();
      }
    },
    "reset-draws": async (el) => {
      const k = el.dataset.kind;
      const name = k === "all" ? "" : counters().find((c) => c[0] === k)[1];
      const text = k === "all"
        ? tr("Remettre tous les compteurs à zéro : tout pourra de nouveau sortir comme si c'était neuf.", "Reset all counters: everything can come up again as if it were new.", "Poner todos los contadores a cero: todo podrá volver a salir como si fuera nuevo.")
        : tr(`Remettre le compteur « ${esc(name)} » à zéro : tout pourra de nouveau sortir comme si c'était neuf.`, `Reset the “${esc(name)}” counter: everything can come up again as if it were new.`, `Poner a cero el contador «${esc(name)}»: todo podrá volver a salir como si fuera nuevo.`);
      if (!(await ask(tr("Remettre à zéro ?", "Reset?", "¿Poner a cero?"), text, RESET(), { danger: true }))) return;
      if (k === "all") drawCounts = {};
      else delete drawCounts[k];
      store.set("drawCounts", drawCounts);
      render();
    },
    "theme": (el) => { settings.theme = el.dataset.key; saveSettings(); applyTheme(); render(); },
    "pick-lang": () => pickLang(),
    "fair-level": (el) => { settings.fairLevel = el.dataset.level; saveSettings(); render(); },
    "cat-toggle": (el) => {
      const c = el.dataset.cat;
      settings.excludedCats = isCatOn(c)
        ? settings.excludedCats.concat(c)
        : settings.excludedCats.filter((x) => x !== c);
      saveSettings();
      render();
    },
    // Ne touche qu'aux catégories de la langue affichée
    "cats-all": () => {
      const cats = allCategories();
      settings.excludedCats = settings.excludedCats.filter((c) => !cats.includes(c));
      saveSettings();
      render();
    },
    "cats-none": () => {
      const cats = allCategories();
      settings.excludedCats = settings.excludedCats.filter((c) => !cats.includes(c)).concat(cats);
      saveSettings();
      render();
    },
    "cat-all": (el) => {
      categoryPairs(el.dataset.cat).forEach((p) => disabledPairs.delete(pairId(p)));
      saveDisabled();
      render();
    },
    "cat-none": (el) => {
      categoryPairs(el.dataset.cat).forEach((p) => disabledPairs.add(pairId(p)));
      saveDisabled();
      render();
    },
    "all-pairs-on": async () => {
      if (await ask(tr("Tout recocher ?", "Check everything again?", "¿Volver a marcar todo?"), tr("Toutes les paires de mots seront de nouveau en jeu.", "All word pairs will be in play again.", "Todas las parejas de palabras volverán a estar en juego."), CHECK_ALL_AGAIN())) {
        disabledPairs = new Set();
        saveDisabled();
        render();
      }
    },
    "pair-del": (el) => { customPairs.splice(+el.dataset.i, 1); store.set("customPairs", customPairs); render(); },
    "item-del": (el) => { lists[listKind].custom.splice(+el.dataset.i, 1); saveList(listKind); render(); },
    "list-all": () => { lists[listKind].disabled = new Set(); saveList(listKind); render(); },
    "list-none": () => {
      listItems(listKind).forEach((t) => lists[listKind].disabled.add(itemId(t)));
      saveList(listKind);
      render();
    },
    "export": (el) => exportData(el.dataset.kind),
    "import": (el) => importData(el.dataset.kind)
  };

  const forms = {
    "add-player": (f) => {
      const name = f.name.value.trim();
      if (!name) return;
      if (inGame(name)) { notify(tr("Déjà dans la partie", "Already in the game", "Ya está en la partida"), tr("Ajoute une initiale pour différencier deux joueurs du même prénom.", "Add an initial to tell apart two players with the same name.", "Añade una inicial para distinguir a dos jugadores con el mismo nombre.")); return; }
      // Un prénom déjà connu reprend son orthographe de la liste
      const known = roster.find((r) => samePlayer(r, name));
      players.push(known || name);
      savePlayers();
      sfx("pop");
      render();
      const input = $app.querySelector('[data-form="add-player"] input');
      if (input) input.focus();
    },
    "white-guess": (f) => {
      const guess = f.guess.value.trim();
      if (!guess) return;
      game.whiteGuess = guess;
      game.whiteGuessed = true;
      if (isGoodGuess(guess, game.civilWord)) finishUc("white");
      else { vibrate([200, 100, 200]); sfx("bad"); render(); }
    },
    "add-pair": (f) => {
      const a = f.a.value.trim();
      const b = f.b.value.trim();
      if (!a || !b) { notify(tr("Il manque un mot", "A word is missing", "Falta una palabra"), tr("Remplis les deux mots.", "Fill in both words.", "Rellena las dos palabras.")); return; }
      if (normalize(a) === normalize(b)) { notify(tr("Mots identiques", "Same words", "Palabras iguales"), tr("Les deux mots doivent être différents.", "The two words must be different.", "Las dos palabras deben ser distintas.")); return; }
      if (/[\s'’-]/.test(a + b)) { notify(tr("Un seul mot", "One word only", "Una sola palabra"), tr("Évite les espaces, tirets et apostrophes : l'Incognito doit pouvoir trouver le mot.", "Avoid spaces, hyphens and apostrophes: the Incognito must be able to find the word.", "Evita espacios, guiones y apóstrofos: el Incógnito tiene que poder encontrar la palabra.")); return; }
      customPairs.unshift([a, b]);
      store.set("customPairs", customPairs);
      render();
    },
    "add-item": (f) => {
      let m;
      if (LISTS[listKind].pair) {
        m = [f.a.value.trim(), f.b.value.trim()];
        if (!m[0] || !m[1]) { notify(tr("Il manque un mime", "A mime is missing", "Falta una mímica"), tr("Remplis les deux mimes.", "Fill in both mimes.", "Rellena las dos mímicas.")); return; }
        if (itemId(m[0]) === itemId(m[1])) { notify(tr("Mimes identiques", "Same mimes", "Mímicas iguales"), tr("Les deux mimes doivent être différents.", "The two mimes must be different.", "Las dos mímicas deben ser distintas.")); return; }
      } else {
        m = f.m.value.trim();
        if (!m) return;
      }
      if (listItems(listKind).some((t) => itemId(t) === itemId(m))) { notify(tr("Déjà dans la liste", "Already in the list", "Ya está en la lista"), tr("Celui-ci existe déjà.", "This one already exists.", "Este ya existe.")); return; }
      lists[listKind].custom.unshift(m);
      saveList(listKind);
      render();
    }
  };

  // Ces boutons ont leur propre son
  const OWN_SOUND = ["uc-reveal", "i-reveal", "m-reveal", "i-ready", "uc-begin", "i-begin", "m-begin", "m-ready", "m-propose", "quick-player"];
  $app.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action], [data-go]");
    if (!el || el.disabled) return;
    if (!OWN_SOUND.includes(el.dataset.action)) sfx("tap");
    if (el.dataset.go) go(el.dataset.go);
    else if (actions[el.dataset.action]) actions[el.dataset.action](el);
  });

  // Retient les catégories ouvertes entre deux affichages
  $app.addEventListener("toggle", (e) => {
    const d = e.target;
    if (d.dataset && d.dataset.fold === "cats") { catsOpen = d.open; return; }
    if (d.dataset && d.dataset.fold === "players") { playersOpen = d.open; return; }
    if (!d.dataset || d.dataset.cat === undefined) return;
    if (d.open) openCats.add(d.dataset.cat);
    else openCats.delete(d.dataset.cat);
  }, true);

  // ---------- Fenêtre des réglages : on la rabat en la glissant vers le bas ----------
  let sheetDrag = null;
  $app.addEventListener("pointerdown", (e) => {
    const grab = e.target.closest(".sheet-grab, .sheet-title");
    if (!grab) return;
    const sh = grab.closest(".sheet");
    sheetDrag = { sh, y: e.clientY, dy: 0, id: e.pointerId };
    sh.classList.add("dragging");
    try { grab.setPointerCapture(e.pointerId); } catch (err) { /* ignoré */ }
  });
  $app.addEventListener("pointermove", (e) => {
    if (!sheetDrag || e.pointerId !== sheetDrag.id) return;
    sheetDrag.dy = Math.max(0, e.clientY - sheetDrag.y);
    sheetDrag.sh.style.transform = `translateY(${sheetDrag.dy}px)`;
  });
  const endSheetDrag = (e) => {
    if (!sheetDrag || e.pointerId !== sheetDrag.id) return;
    const { sh, dy } = sheetDrag;
    sheetDrag = null;
    sh.classList.remove("dragging");
    if (dy > 90) closeSheet();
    else sh.style.transform = "";
  };
  $app.addEventListener("pointerup", endSheetDrag);
  $app.addEventListener("pointercancel", endSheetDrag);

  // ---------- Glisser-déposer des joueurs (poignée à points) ----------
  // La tuile saisie se soulève (agrandie, ombrée) et suit le doigt ;
  // les autres glissent pour lui faire de la place.
  let drag = null;

  $app.addEventListener("pointerdown", (e) => {
    const grip = e.target.closest(".grip");
    if (!grip || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    const li = grip.closest("li");
    const list = li.parentElement;
    const items = [...list.children];
    drag = {
      li, list, items,
      from: items.indexOf(li),
      to: items.indexOf(li),
      startY: e.clientY,
      rects: items.map((el) => el.getBoundingClientRect()),
      pointerId: e.pointerId
    };
    grip.setPointerCapture(e.pointerId);
    li.classList.add("dragging");
    list.classList.add("sorting");
    vibrate(12);
  });

  $app.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { li, items, from, rects } = drag;
    const top = rects[0].top - rects[from].top;
    const bottom = rects[rects.length - 1].bottom - rects[from].bottom;
    const dy = Math.max(top - 12, Math.min(bottom + 12, e.clientY - drag.startY));
    li.style.transform = `translateY(${dy}px) scale(1.04)`;
    // Nouvelle place : celle dont le milieu est dépassé par le centre de la tuile
    const center = rects[from].top + rects[from].height / 2 + dy;
    let to = from;
    rects.forEach((r, i) => {
      const mid = r.top + r.height / 2;
      if (i < from && center < mid && to === from) to = i;
      if (i > from && center > mid) to = i;
    });
    const h = rects[from].height;
    items.forEach((el, i) => {
      let shift = 0;
      if (from < to && i > from && i <= to) shift = -1;
      if (from > to && i >= to && i < from) shift = 1;
      if (i !== from) el.style.transform = shift ? `translateY(${shift * h}px)` : "";
      // Les numéros suivent l'ordre en direct
      const num = el.querySelector(".num");
      if (num) num.textContent = (i === from ? to : i + shift) + 1;
    });
    if (to !== drag.to) vibrate(6);
    drag.to = to;
  });

  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { from, to } = drag;
    drag = null;
    if (from !== to) {
      const [moved] = players.splice(from, 1);
      players.splice(to, 0, moved);
      savePlayers();
    }
    render();
  };
  $app.addEventListener("pointerup", endDrag);
  $app.addEventListener("pointercancel", endDrag);

  // Au clavier : flèches haut / bas sur la poignée
  $app.addEventListener("keydown", (e) => {
    const grip = e.target.closest && e.target.closest(".grip");
    if (!grip || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    e.preventDefault();
    const i = +grip.dataset.i;
    const j = e.key === "ArrowUp" ? i - 1 : i + 1;
    if (j < 0 || j >= players.length) return;
    [players[i], players[j]] = [players[j], players[i]];
    savePlayers();
    render();
    const again = $app.querySelector(`.grip[data-i="${j}"]`);
    if (again) again.focus();
  });

  $app.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-form]");
    if (!f) return;
    e.preventDefault();
    forms[f.dataset.form] && forms[f.dataset.form](f);
  });

  $app.addEventListener("change", (e) => {
    if (e.target.dataset.change === "pair") {
      // Mise à jour sur place pour garder la catégorie ouverte
      const id = e.target.dataset.id;
      if (e.target.checked) disabledPairs.delete(id);
      else disabledPairs.add(id);
      saveDisabled();
      const counter = [...$app.querySelectorAll("[data-count]")].find((x) => x.dataset.count === e.target.dataset.cat);
      if (counter) counter.textContent = catCount(e.target.dataset.cat);
      return;
    }
    if (e.target.dataset.change === "roster") {
      const name = rosterView()[+e.target.dataset.i];
      if (e.target.checked) { if (!inGame(name)) players.push(name); }
      else players = players.filter((p) => normalize(p) !== normalize(name));
      savePlayers();
      const counter = document.getElementById("roster-count");
      if (counter) counter.textContent = `${players.length}/${rosterView().length}`;
      return;
    }
    if (e.target.dataset.change === "item") {
      const l = lists[listKind];
      if (e.target.checked) l.disabled.delete(e.target.dataset.id);
      else l.disabled.add(e.target.dataset.id);
      saveList(listKind);
      const counter = document.getElementById("list-count");
      if (counter) counter.textContent = listCount(listKind);
      return;
    }
  });

  // Bouton retour du téléphone (appelé par l'appli Android)
  window.mbBack = () => {
    if (!$modal.hidden) { closeModal(false); return true; }
    if (sheetOpen && $app.querySelector(".sheet")) { closeSheet(); return true; }
    const back = $app.querySelector(".bar [data-go]");
    if (back) { back.click(); return true; }
    // Écran de partie sans barre du haut (compte à rebours et mime d'Infiltration) :
    // on demande avant de quitter la partie, au lieu de fermer l'appli
    if (IN_GAME.includes(screen)) { go("home"); return true; }
    return false;
  };

  applyLang();
  applyTheme();
  render();


  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => { /* hors-ligne indisponible */ });
  }
})();
