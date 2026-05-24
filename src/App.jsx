import { useState, useEffect } from 'react';

const CATEGORIES = [
  { id: 'structure', label: 'Structures', icon: '🏗️' },
  { id: 'materiaux', label: 'Matériaux', icon: '🧱' },
  { id: 'fondations', label: 'Fondations', icon: '⛏️' },
  { id: 'hydraulique', label: 'Hydraulique', icon: '💧' },
  { id: 'beton', label: 'Béton', icon: '🔩' },
  { id: 'securite', label: 'Sécurité', icon: '🦺' },
];

const LEVELS = ['Débutant', 'Intermédiaire', 'Avancé'];
const INTERVALS = [3, 7, 21, 60];

function getDayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function levelClass(level) {
  if (level === 'Débutant') return 'level-debutant';
  if (level === 'Intermédiaire') return 'level-intermediaire';
  if (level === 'Avancé') return 'level-avance';
  return 'level-intermediaire';
}

const SEED_FACTS = [
  {
    title: "Charge d'exploitation logement",
    body: "Pour un logement, la charge d'exploitation à considérer dans les calculs est de 150 kg/m² selon l'Eurocode 1.",
    easy_explanation: "Les ingénieurs estiment que tous les meubles et occupants d'un logement pèsent en moyenne 150 kg par mètre carré.",
    very_easy_explanation: "Imagine que tu poses tout ton mobilier sur un grand tapis d'un mètre sur un mètre — environ 150 kg.",
    category: 'structure', level: 'Débutant', emoji: '📏',
  },
  {
    title: "Module d'Young du béton",
    body: "Le module d'élasticité du béton armé est d'environ 30 000 MPa.",
    easy_explanation: "Le béton (30 000 MPa) est 7 fois moins rigide que l'acier, d'où leur association.",
    very_easy_explanation: "C'est un chiffre qui dit si un matériau est mou ou dur.",
    category: 'beton', level: 'Intermédiaire', emoji: '🔩',
  },
  {
    title: 'Largeur des semelles filantes',
    body: 'Pour une semelle filante, la largeur minimale est généralement 3 fois la largeur du mur supporté.',
    easy_explanation: 'On élargit la base du mur pour répartir le poids sur plus de surface de sol.',
    very_easy_explanation: "C'est comme des raquettes à neige : plus large = on s'enfonce moins.",
    category: 'fondations', level: 'Débutant', emoji: '⛏️',
  },
  {
    title: 'Consolidation des argiles',
    body: "Le tassement d'un sol argileux saturé peut prendre plusieurs mois à plusieurs années.",
    easy_explanation: "L'eau emprisonnée dans l'argile s'évacue très lentement.",
    very_easy_explanation: "L'argile mouillée, c'est comme une éponge bouchée.",
    category: 'fondations', level: 'Intermédiaire', emoji: '📉',
  },
  {
    title: 'Coefficient de Poisson',
    body: 'Coefficient de Poisson : Béton ≈ 0,2 ; Acier ≈ 0,3.',
    easy_explanation: "Quand on comprime un matériau, il s'étale sur les côtés.",
    very_easy_explanation: "Comme une pâte à modeler qu'on écrase.",
    category: 'materiaux', level: 'Avancé', emoji: '🧱',
  },
];

const SEED_BUSINESS = [
  {
    title: 'Fabrique de parpaings stabilisés terre-ciment',
    concept: 'Production locale de briques compressées terre-ciment (BTC) à 30-40% moins cher que les parpaings importés.',
    location_detail: 'Kinshasa (Mont Ngafula, Maluku), Lubumbashi, Goma.',
    target_clients: 'Particuliers auto-constructeurs, petits entrepreneurs, ONG.',
    investment_breakdown: {
      total: '$2,500 - $8,000',
      details: ['Presse manuelle BTC : $1,500-$3,500', 'Bétonnière 200L : $400-$700', 'Stock ciment : $400', 'Outils : $200', 'Location terrain : $300-$1,500'],
    },
    monthly_costs: 'Ciment ($600), main d\'œuvre ($240), divers ($150). Total ~$1,000/mois',
    revenue: '$1,500 - $4,000/mois',
    revenue_detail: '800-1,500 briques/jour × $0.15-0.25 marge.',
    break_even: '4 à 7 mois',
    skills: ['Dosage liants', 'Gestion équipe', 'Démarchage', 'Caisse', 'Contrôle qualité'],
    risks: ['Saison des pluies', 'Concurrence informelle', 'Méfiance BTC', 'Vol stock', 'Prix ciment volatil'],
    marketing: 'Mur démonstratif, vidéos TikTok, partenariats maçons.',
    first_steps: 'Sem 1: benchmark concurrents. Sem 2: trouver terrain. Sem 3: commander presse. Sem 4: produire test.',
    scaling: 'À 12 mois: 2ème presse + camion. À 24 mois: pavés autobloquants.',
    emoji: '🧱',
  },
];

export default function App() {
  const [facts, setFacts] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [saved, setSaved] = useState([]);
  const [reviewQueue, setReviewQueue] = useState([]);
  const [view, setView] = useState('home');
  const [revealed, setRevealed] = useState({});
  const [easyMode, setEasyMode] = useState({});
  const [veryEasyMode, setVeryEasyMode] = useState({});
  const [completed, setCompleted] = useState({});
  const [reviewRated, setReviewRated] = useState({});
  const [streak, setStreak] = useState(0);
  const [loadError, setLoadError] = useState(false);

  const [businessIdeas, setBusinessIdeas] = useState([]);
  const [loadingBusiness, setLoadingBusiness] = useState(false);
  const [savedBusiness, setSavedBusiness] = useState([]);
  const [expandedIdea, setExpandedIdea] = useState(null);
  const [businessError, setBusinessError] = useState(false);

  const [chatOpen, setChatOpen] = useState({});
  const [chatHistory, setChatHistory] = useState({});
  const [chatInput, setChatInput] = useState({});
  const [chatLoading, setChatLoading] = useState({});

  const [showInstallHint, setShowInstallHint] = useState(false);

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem('cs_saved') || '[]'));
      setReviewQueue(JSON.parse(localStorage.getItem('cs_review_queue') || '[]'));
      setSavedBusiness(JSON.parse(localStorage.getItem('cs_saved_business') || '[]'));
      setStreak(parseInt(localStorage.getItem('cs_streak') || '0'));

      const todayKey = getDayKey();
      const cachedFacts = localStorage.getItem(`cs_facts_${todayKey}`);
      const cachedProgress = localStorage.getItem(`cs_progress_${todayKey}`);
      const r = JSON.parse(localStorage.getItem('cs_review_queue') || '[]');
      if (cachedFacts) {
        setFacts(JSON.parse(cachedFacts));
        if (cachedProgress) {
          const p = JSON.parse(cachedProgress);
          setCurrentIdx(p.currentIdx || 0);
          setCompleted(p.completed || {});
          setRevealed(p.revealed || {});
          setReviewRated(p.reviewRated || {});
        }
      } else {
        loadFacts(undefined, undefined, r);
      }
      const cb = localStorage.getItem(`cs_business_${todayKey}`);
      if (cb) setBusinessIdeas(JSON.parse(cb));
    } catch (e) { loadFacts(); }

    // iOS install hint: show only on iOS Safari, not yet installed, not previously dismissed
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    const dismissed = localStorage.getItem('cs_install_dismissed') === '1';
    if (isIOS && !isStandalone && !dismissed) {
      setTimeout(() => setShowInstallHint(true), 4000);
    }
  }, []);

  useEffect(() => {
    if (facts.length > 0) {
      try {
        localStorage.setItem(`cs_progress_${getDayKey()}`, JSON.stringify({ currentIdx, completed, revealed, reviewRated }));
      } catch (e) {}
    }
  }, [currentIdx, completed, revealed, reviewRated, facts]);

  function getDueReviews(queue) {
    const todayKey = getDayKey();
    return queue.filter((item) => item.nextReviewDate <= todayKey);
  }

  async function loadFacts(cat, lvl, queueOverride) {
    setLoading(true);
    setRevealed({}); setEasyMode({}); setVeryEasyMode({}); setCompleted({});
    setCurrentIdx(0); setLoadError(false); setReviewRated({});
    setChatHistory({}); setChatOpen({});

    const queue = queueOverride !== undefined ? queueOverride : reviewQueue;
    const dueReviews = getDueReviews(queue);
    let reviewCount = 0;
    if (dueReviews.length > 0) {
      const roll = Math.random();
      if (roll < 0.4) reviewCount = 0;
      else if (roll < 0.75) reviewCount = 1;
      else reviewCount = Math.min(2, dueReviews.length);
    }
    const newFactsCount = 5 - reviewCount;
    const category = cat !== undefined ? cat : selectedCategory;
    const level = lvl !== undefined ? lvl : selectedLevel;
    const catLabel = category === 'all' ? 'tous domaines' : CATEGORIES.find((c) => c.id === category)?.label;
    const lvlLabel = level === 'all' ? 'tous niveaux' : level;

    const prompt = `Tu es expert en génie civil. Génère ${newFactsCount} faits techniques DIFFÉRENTS.
Domaine: ${catLabel}, Niveau: ${lvlLabel}
Réponds UNIQUEMENT en JSON valide (tableau de ${newFactsCount} objets), sans markdown:
[{"title":"Titre court (max 8 mots)","body":"Explication technique précise 3-5 phrases avec valeurs/formules.","easy_explanation":"Explication claire 2-3 phrases, sans jargon, technique.","very_easy_explanation":"TRÈS simple, 2-3 phrases avec analogie quotidienne.","category":"${category === 'all' ? 'materiaux' : category}","level":"${level === 'all' ? 'Intermédiaire' : level}","emoji":"1 emoji"}]`;

    let newFacts = [];
    if (newFactsCount > 0) {
      try {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 6000, messages: [{ role: 'user', content: prompt }] }),
        });
        const data = await res.json();
        const text = data.content?.map((b) => b.text || '').join('') || '';
        const clean = text.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(clean);
        newFacts = (Array.isArray(parsed) ? parsed : [parsed]).map((f) => ({ ...f, isReview: false }));
      } catch (e) {
        newFacts = SEED_FACTS.slice(0, newFactsCount).map((f) => ({ ...f, isReview: false }));
        setLoadError(true);
      }
    }

    const shuffledReviews = [...dueReviews].sort(() => Math.random() - 0.5).slice(0, reviewCount);
    const reviewFacts = shuffledReviews.map((item) => ({ ...item.fact, isReview: true, reviewMeta: item }));
    let mixed = [...newFacts];
    reviewFacts.forEach((rf) => {
      const pos = Math.floor(Math.random() * (mixed.length + 1));
      mixed.splice(pos, 0, rf);
    });
    mixed = mixed.slice(0, 5);
    setFacts(mixed);
    try { localStorage.setItem(`cs_facts_${getDayKey()}`, JSON.stringify(mixed)); } catch (e) {}
    setLoading(false);
  }

  async function loadBusinessIdeas() {
    setLoadingBusiness(true); setBusinessError(false); setExpandedIdea(null);
    const prompt = `Tu es expert en entrepreneuriat BTP en RDC (Kinshasa). Tu connais l'écosystème: économie informelle dominante mais $ USD utilisé pour > $100, déficit logements ~4M, problèmes SNEL, imports Chine/Turquie/EAU, ports Matadi/Boma/Pointe-Noire, mines Katanga/Kolwezi, climat équatorial, expansion Kinshasa, banques (Rawbank, FBN, Equity, TMB).
Génère 3 IDÉES DE BUSINESS DIFFÉRENTES dans construction. Mix niveaux: petite (<$5K), moyenne ($5-30K), ambitieuse ($30K+).
TRÈS DÉTAILLÉ et EXPLOITABLE. Devise: USD partout (jamais FCFA).
Réponds UNIQUEMENT en JSON valide (tableau de 3), sans markdown:
[{"title":"...","concept":"...","location_detail":"...","target_clients":"...","investment_breakdown":{"total":"$X - $Y","details":["poste 1 : $X","poste 2 : $Y"]},"monthly_costs":"...","revenue":"$X - $Y/mois","revenue_detail":"...","break_even":"X à Y mois","skills":["..","..","..","..",".."],"risks":["..","..","..","..",".."],"marketing":"...","first_steps":"Sem 1: ... Sem 2: ...","scaling":"À 12 mois: ... À 24 mois: ...","emoji":"1 emoji"}]`;
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 8000, messages: [{ role: 'user', content: prompt }] }),
      });
      const data = await res.json();
      const text = data.content?.map((b) => b.text || '').join('') || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      setBusinessIdeas(arr);
      try { localStorage.setItem(`cs_business_${getDayKey()}`, JSON.stringify(arr)); } catch (e) {}
    } catch (e) {
      setBusinessIdeas(SEED_BUSINESS);
      setBusinessError(true);
    }
    setLoadingBusiness(false);
  }

  function saveFact(fact) {
    if (!fact || fact.isReview) return;
    const cleanFact = { ...fact };
    delete cleanFact.isReview; delete cleanFact.reviewMeta;
    const updated = [cleanFact, ...saved.filter((f) => f.title !== cleanFact.title)].slice(0, 100);
    setSaved(updated);
    try { localStorage.setItem('cs_saved', JSON.stringify(updated)); } catch (e) {}
    if (!reviewQueue.some((r) => r.factTitle === cleanFact.title)) {
      const today = new Date();
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + INTERVALS[0]);
      const newEntry = { factTitle: cleanFact.title, fact: cleanFact, nextReviewDate: getDayKey(nextDate), intervalIdx: 0, addedDate: getDayKey() };
      const updatedQueue = [newEntry, ...reviewQueue];
      setReviewQueue(updatedQueue);
      try { localStorage.setItem('cs_review_queue', JSON.stringify(updatedQueue)); } catch (e) {}
    }
  }

  function saveBusinessIdea(idea) {
    if (!idea) return;
    const updated = [idea, ...savedBusiness.filter((b) => b.title !== idea.title)].slice(0, 50);
    setSavedBusiness(updated);
    try { localStorage.setItem('cs_saved_business', JSON.stringify(updated)); } catch (e) {}
  }

  const isBusinessSaved = (idea) => savedBusiness.some((b) => b.title === idea?.title);
  const isSaved = (fact) => saved.some((f) => f.title === fact?.title);

  function rateReview(idx, rating) {
    const fact = facts[idx];
    if (!fact?.isReview || !fact.reviewMeta) return;
    setReviewRated({ ...reviewRated, [idx]: rating });
    const today = new Date();
    let newIntervalIdx = fact.reviewMeta.intervalIdx;
    if (rating === 'easy') newIntervalIdx = Math.min(newIntervalIdx + 1, INTERVALS.length - 1);
    else if (rating === 'hard') newIntervalIdx = 0;
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + INTERVALS[newIntervalIdx]);
    const updatedQueue = reviewQueue.map((item) =>
      item.factTitle === fact.title ? { ...item, nextReviewDate: getDayKey(nextDate), intervalIdx: newIntervalIdx, lastRated: rating } : item
    );
    setReviewQueue(updatedQueue);
    try { localStorage.setItem('cs_review_queue', JSON.stringify(updatedQueue)); } catch (e) {}
  }

  function markComplete(idx) {
    setCompleted({ ...completed, [idx]: true });
    if (idx < facts.length - 1) setTimeout(() => setCurrentIdx(idx + 1), 300);
    else {
      const todayKey = getDayKey();
      const lastDay = localStorage.getItem('cs_last_day');
      if (lastDay !== todayKey) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        const newStreak = lastDay === getDayKey(y) ? streak + 1 : 1;
        setStreak(newStreak);
        try { localStorage.setItem('cs_streak', newStreak); localStorage.setItem('cs_last_day', todayKey); } catch (e) {}
      }
    }
  }

  async function askQuestion(idx) {
    const q = (chatInput[idx] || '').trim();
    if (!q) return;
    const fact = facts[idx];
    const history = chatHistory[idx] || [];
    const newHistory = [...history, { role: 'user', text: q }];
    setChatHistory({ ...chatHistory, [idx]: newHistory });
    setChatInput({ ...chatInput, [idx]: '' });
    setChatLoading({ ...chatLoading, [idx]: true });
    const ctx = newHistory.map((h) => `${h.role === 'user' ? 'Q' : 'R'}: ${h.text}`).join('\n\n');
    const prompt = `Expert génie civil aidant un étudiant.\nFAIT: ${fact.title} — ${fact.body}\nCONVERSATION:\n${ctx}\nRéponds clairement en 3-6 phrases.`;
    let attempts = 0, success = false, lastError = '';
    while (attempts < 2 && !success) {
      attempts++;
      try {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1500, messages: [{ role: 'user', content: prompt }] }),
        });
        if (!res.ok) { lastError = `HTTP ${res.status}`; continue; }
        const data = await res.json();
        const text = data.content?.map((b) => b.text || '').join('').trim() || '';
        if (!text) { lastError = 'Réponse vide'; continue; }
        setChatHistory((prev) => ({ ...prev, [idx]: [...newHistory, { role: 'assistant', text }] }));
        success = true;
      } catch (e) { lastError = e.message || 'Erreur'; }
    }
    if (!success) setChatHistory((prev) => ({ ...prev, [idx]: [...newHistory, { role: 'assistant', text: `❌ ${lastError}.` }] }));
    setChatLoading({ ...chatLoading, [idx]: false });
  }

  function dismissInstallHint() {
    setShowInstallHint(false);
    try { localStorage.setItem('cs_install_dismissed', '1'); } catch (e) {}
  }

  const fact = facts[currentIdx];
  const totalDone = Object.keys(completed).filter((k) => completed[k]).length;
  const allDone = facts.length > 0 && totalDone === facts.length;
  const reviewsInToday = facts.filter((f) => f.isReview).length;
  const canProceed = !fact?.isReview || reviewRated[currentIdx];

  return (
    <div className="app">
      <header className="topbar">
        {view !== 'home' ? (
          <button className="btn-back" onClick={() => setView('home')}>← Leçons</button>
        ) : (
          <div className="brand">
            <img src="/icons/icon-192.png" alt="" className="brand-logo" />
            <div className="brand-text">
              <div className="brand-title">Chantier du Savoir</div>
              <div className="brand-subtitle">Génie Civil & Bâtiment</div>
            </div>
          </div>
        )}
        <div className="topbar-actions">
          {streak > 0 && view === 'home' && <div className="streak">🔥 {streak}j</div>}
          <button
            className={`btn-tab business ${view === 'business' ? 'active' : ''}`}
            onClick={() => {
              setView(view === 'business' ? 'home' : 'business');
              if (view !== 'business' && businessIdeas.length === 0) loadBusinessIdeas();
            }}
          >💼 Business</button>
          <button
            className={`btn-tab ${view === 'saved' ? 'active' : ''}`}
            onClick={() => setView(view === 'saved' ? 'home' : 'saved')}
          >📚 {saved.length}</button>
        </div>
      </header>

      {view === 'business' ? (
        <BusinessView {...{ businessIdeas, loadingBusiness, loadBusinessIdeas, expandedIdea, setExpandedIdea, businessError, savedBusiness, saveBusinessIdea, isBusinessSaved, setView }} />
      ) : view === 'saved' ? (
        <SavedView {...{ saved, reviewQueue, setView }} />
      ) : (
        <HomeView {...{ facts, currentIdx, setCurrentIdx, loading, fact, selectedCategory, setSelectedCategory, selectedLevel, setSelectedLevel, loadFacts, allDone, reviewsInToday, revealed, setRevealed, easyMode, setEasyMode, veryEasyMode, setVeryEasyMode, completed, canProceed, reviewRated, rateReview, markComplete, saveFact, isSaved, chatOpen, setChatOpen, chatHistory, chatInput, setChatInput, chatLoading, askQuestion, loadError }} />
      )}

      {showInstallHint && (
        <div className="install-hint">
          <span className="install-hint-icon">📲</span>
          <div className="install-hint-text">
            <strong>Installer l'app</strong> — appuie sur <span style={{ fontSize: 16 }}>⎙</span> puis "Sur l'écran d'accueil"
          </div>
          <button className="install-hint-close" onClick={dismissInstallHint}>✕</button>
        </div>
      )}
    </div>
  );
}

/* ────────── HOME VIEW ────────── */

function HomeView(p) {
  const { facts, currentIdx, setCurrentIdx, loading, fact,
    selectedCategory, setSelectedCategory, selectedLevel, setSelectedLevel, loadFacts,
    allDone, reviewsInToday, revealed, setRevealed,
    easyMode, setEasyMode, veryEasyMode, setVeryEasyMode,
    completed, canProceed, reviewRated, rateReview,
    markComplete, saveFact, isSaved,
    chatOpen, setChatOpen, chatHistory, chatInput, setChatInput,
    chatLoading, askQuestion, loadError } = p;

  return (
    <main className="page">
      {facts.length > 0 && (
        <div className="progress">
          {facts.map((f, i) => (
            <div key={i}
              className={`progress-dot ${i === currentIdx ? 'large active' : 'small'} ${completed[i] ? 'done' : ''} ${f.isReview ? 'review' : ''}`}
            />
          ))}
        </div>
      )}

      {reviewsInToday > 0 && (
        <div className="banner-info">
          🧠 Aujourd'hui : {5 - reviewsInToday} nouveau{5 - reviewsInToday > 1 ? 'x' : ''} + {reviewsInToday} récap
        </div>
      )}

      <div>
        <div className="filter-label">Domaine</div>
        <div className="chip-row">
          <button className={`chip ${selectedCategory === 'all' ? 'active' : ''}`} onClick={() => { setSelectedCategory('all'); loadFacts('all', selectedLevel); }}>Tout</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} className={`chip ${selectedCategory === c.id ? 'active' : ''}`} onClick={() => { setSelectedCategory(c.id); loadFacts(c.id, selectedLevel); }}>
              {c.icon} {c.label}
            </button>
          ))}
        </div>
        <div className="filter-label">Niveau</div>
        <div className="chip-row">
          <button className={`chip ${selectedLevel === 'all' ? 'active' : ''}`} onClick={() => { setSelectedLevel('all'); loadFacts(selectedCategory, 'all'); }}>Tous</button>
          {LEVELS.map((l) => (
            <button key={l} className={`chip ${selectedLevel === l ? 'active' : ''}`} onClick={() => { setSelectedLevel(l); loadFacts(selectedCategory, l); }}>{l}</button>
          ))}
        </div>
      </div>

      {allDone && (
        <div className="celebration">
          <div className="celebration-emoji">🎉</div>
          <div className="celebration-title">Bravo ! 5/5 terminés</div>
          <div className="celebration-text">Tu as appris 5 nouveaux concepts aujourd'hui.</div>
          <button className="btn-primary" style={{ flex: 'none', padding: '12px 24px' }} onClick={() => loadFacts()}>🔄 Charger 5 nouveaux faits</button>
        </div>
      )}

      <article className={`fact-card ${fact?.isReview ? 'review' : ''}`}>
        {loading ? (
          <div className="loader-card">
            <span className="loader-icon">⚙️</span>
            <div className="loader-text">Génération des faits du jour...</div>
          </div>
        ) : fact ? (
          <>
            <div className={`fact-banner ${fact.isReview ? 'review' : ''}`}>
              <span className="fact-step">{fact.isReview ? '🔄 RÉCAP' : '✨ NOUVEAU'} · {currentIdx + 1} / {facts.length}</span>
              <div className="badges">
                <span className={`badge ${levelClass(fact.level)}`}>{fact.level}</span>
                <span className="badge category">
                  {CATEGORIES.find((c) => c.id === fact.category)?.icon} {CATEGORIES.find((c) => c.id === fact.category)?.label || fact.category}
                </span>
              </div>
            </div>

            <div className="fact-body">
              <div className="fact-header">
                <span className="fact-emoji">{fact.emoji || '🏗️'}</span>
                <h2 className="fact-title">{fact.title}</h2>
              </div>

              {!revealed[currentIdx] ? (
                <button className={`fact-reveal ${fact.isReview ? 'review' : ''}`} onClick={() => setRevealed({ ...revealed, [currentIdx]: true })}>
                  {fact.isReview ? '👆 Te souviens-tu ?' : '👆 Toucher pour révéler'}
                </button>
              ) : (
                <div className="fact-content">
                  <p className={`fact-text ${fact.isReview ? 'review' : ''}`}>{fact.body}</p>

                  {fact.isReview && (
                    <div className="review-rating">
                      <div className="review-rating-label">🧠 Comment t'en souvenais-tu ?</div>
                      {reviewRated[currentIdx] ? (
                        <div className={`rate-result ${reviewRated[currentIdx]}`}>
                          ✓ {reviewRated[currentIdx] === 'easy' ? 'Facile' : reviewRated[currentIdx] === 'medium' ? 'Moyen' : 'Difficile'}
                        </div>
                      ) : (
                        <div className="rate-btn-group">
                          <button className="rate-btn hard" onClick={() => rateReview(currentIdx, 'hard')}>😓 Difficile</button>
                          <button className="rate-btn medium" onClick={() => rateReview(currentIdx, 'medium')}>🤔 Moyen</button>
                          <button className="rate-btn easy" onClick={() => rateReview(currentIdx, 'easy')}>😎 Facile</button>
                        </div>
                      )}
                    </div>
                  )}

                  {fact.easy_explanation && (
                    <>
                      <button className={`explain-toggle simple ${easyMode[currentIdx] ? 'open' : ''}`} onClick={() => setEasyMode({ ...easyMode, [currentIdx]: !easyMode[currentIdx] })}>
                        {easyMode[currentIdx] ? '🙈 Cacher l\'explication simplifiée' : '💡 Voir l\'explication simplifiée'}
                      </button>
                      {easyMode[currentIdx] && (
                        <div className="explain-box simple">
                          <div className="explain-label simple">💡 En clair</div>
                          <p className="explain-text">{fact.easy_explanation}</p>
                        </div>
                      )}
                    </>
                  )}

                  {fact.very_easy_explanation && (
                    <>
                      <button className={`explain-toggle very-simple ${veryEasyMode[currentIdx] ? 'open' : ''}`} onClick={() => setVeryEasyMode({ ...veryEasyMode, [currentIdx]: !veryEasyMode[currentIdx] })}>
                        {veryEasyMode[currentIdx] ? '🙈 Cacher version très simple' : '🌱 Encore plus simple (avec analogie)'}
                      </button>
                      {veryEasyMode[currentIdx] && (
                        <div className="explain-box very-simple">
                          <div className="explain-label very-simple">🌱 Imagine que…</div>
                          <p className="explain-text italic">{fact.very_easy_explanation}</p>
                        </div>
                      )}
                    </>
                  )}

                  <button className={`explain-toggle chat ${chatOpen[currentIdx] ? 'open' : ''}`} onClick={() => setChatOpen({ ...chatOpen, [currentIdx]: !chatOpen[currentIdx] })}>
                    {chatOpen[currentIdx] ? '🙈 Fermer les questions' : '💬 Poser une question'}
                  </button>
                  {chatOpen[currentIdx] && (
                    <div className="chat-box">
                      {(chatHistory[currentIdx] || []).map((msg, i) => (
                        <div key={i} className={`chat-msg ${msg.role}`}>
                          <div className="chat-bubble">{msg.text}</div>
                        </div>
                      ))}
                      {chatLoading[currentIdx] && <div className="chat-thinking">⏳ Réflexion...</div>}
                      <div className="chat-input-row">
                        <input
                          className="chat-input"
                          value={chatInput[currentIdx] || ''}
                          onChange={(e) => setChatInput({ ...chatInput, [currentIdx]: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && !chatLoading[currentIdx] && askQuestion(currentIdx)}
                          placeholder="Votre question..."
                          disabled={chatLoading[currentIdx]}
                        />
                        <button className="chat-send" onClick={() => askQuestion(currentIdx)} disabled={chatLoading[currentIdx]}>↑</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="action-row">
              {!fact.isReview && (
                <button className={`btn-secondary ${isSaved(fact) ? 'saved' : ''}`} onClick={() => saveFact(fact)}>
                  {isSaved(fact) ? '✅ Sauvé' : '🔖 Sauver'}
                </button>
              )}
              {revealed[currentIdx] && !completed[currentIdx] && canProceed && (
                <button className={`btn-primary ${fact.isReview ? 'purple' : ''}`} onClick={() => markComplete(currentIdx)}>
                  {currentIdx === facts.length - 1 ? '🎉 Terminer' : '✓ Suivant →'}
                </button>
              )}
              {revealed[currentIdx] && !completed[currentIdx] && !canProceed && (
                <div className="btn-disabled">Évalue ton souvenir</div>
              )}
              {completed[currentIdx] && currentIdx < facts.length - 1 && (
                <button className="btn-primary" onClick={() => setCurrentIdx(currentIdx + 1)}>Suivant →</button>
              )}
            </div>

            {currentIdx > 0 && (
              <button className="btn-prev" onClick={() => setCurrentIdx(currentIdx - 1)}>← Revoir le précédent</button>
            )}
          </>
        ) : (
          <div className="loader-card">
            <div className="loader-text">Erreur de chargement</div>
            <button className="btn-primary" style={{ flex: 'none', padding: '10px 20px', marginTop: 16 }} onClick={() => loadFacts()}>Réessayer</button>
          </div>
        )}
      </article>

      {loadError && <div className="banner-error">⚠️ Faits de secours affichés</div>}
    </main>
  );
}

/* ────────── BUSINESS VIEW ────────── */

function BusinessView({ businessIdeas, loadingBusiness, loadBusinessIdeas, expandedIdea, setExpandedIdea, businessError, savedBusiness, saveBusinessIdea, isBusinessSaved, setView }) {
  return (
    <main className="page">
      <div className="business-hero">
        <div className="business-hero-icon">💼 🇨🇩</div>
        <div className="business-hero-title">Idées Business du Jour</div>
        <div className="business-hero-sub">Secteur BTP · RDC · USD $</div>
      </div>

      <div className="warning-banner">
        ⚠️ Chiffres en <strong>USD</strong>, estimations indicatives générées par IA. Valide toujours sur le terrain avant de te lancer.
      </div>

      {loadingBusiness ? (
        <div className="fact-card">
          <div className="loader-card">
            <span className="loader-icon">💡</span>
            <div className="loader-text">Génération de 3 idées détaillées...</div>
            <div className="loader-subtext">(30-45 secondes)</div>
          </div>
        </div>
      ) : businessIdeas.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <button className="btn-primary" style={{ flex: 'none', padding: '14px 24px' }} onClick={loadBusinessIdeas}>💡 Générer les 3 idées du jour</button>
        </div>
      ) : (
        <>
          {businessIdeas.map((idea, i) => {
            const isExpanded = expandedIdea === i;
            return (
              <article key={i} className="idea-card">
                <button className="idea-header" onClick={() => setExpandedIdea(isExpanded ? null : i)}>
                  <div className="idea-header-top">
                    <span className="idea-emoji">{idea.emoji || '💡'}</span>
                    <div className="idea-text">
                      <div className="idea-title">{idea.title}</div>
                      <div className="idea-concept">{idea.concept}</div>
                    </div>
                    <span className={`idea-chevron ${isExpanded ? 'open' : ''}`}>▼</span>
                  </div>
                  <div className="idea-tags">
                    <span className="idea-tag invest">💰 {idea.investment_breakdown?.total || idea.investment || '—'}</span>
                    <span className="idea-tag revenue">📈 {idea.revenue}</span>
                    {idea.break_even && <span className="idea-tag breakeven">⏱️ {idea.break_even}</span>}
                  </div>
                </button>

                {isExpanded && (
                  <div className="idea-body">
                    <div className="idea-body-divider">
                      {idea.location_detail && <DetailSection icon="📍" label="Marché & Localisation" content={idea.location_detail} />}
                      {idea.target_clients && <DetailSection icon="🎯" label="Clients cibles" content={idea.target_clients} />}

                      {idea.investment_breakdown && (
                        <div className="detail-section">
                          <div className="detail-label">💰 Investissement détaillé</div>
                          <div className="detail-box invest">
                            <div className="detail-box-amount invest">Total : {idea.investment_breakdown.total}</div>
                            {idea.investment_breakdown.details && (
                              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.7, color: '#fde68a' }}>
                                {idea.investment_breakdown.details.map((d, j) => <li key={j}>{d}</li>)}
                              </ul>
                            )}
                          </div>
                        </div>
                      )}

                      {idea.monthly_costs && <DetailSection icon="📊" label="Charges mensuelles" content={idea.monthly_costs} />}

                      {(idea.revenue || idea.revenue_detail) && (
                        <div className="detail-section">
                          <div className="detail-label">📈 Revenus estimés</div>
                          <div className="detail-box revenue">
                            <div className="detail-box-amount revenue">{idea.revenue}</div>
                            {idea.revenue_detail && <div style={{ fontSize: 13, color: '#bbf7d0', lineHeight: 1.6 }}>{idea.revenue_detail}</div>}
                          </div>
                        </div>
                      )}

                      {Array.isArray(idea.skills) && (
                        <div className="detail-section">
                          <div className="detail-label">🛠️ Compétences requises</div>
                          <ul className="detail-content cards-list">
                            {idea.skills.map((s, j) => <li key={j}>{s}</li>)}
                          </ul>
                        </div>
                      )}

                      {Array.isArray(idea.risks) && (
                        <div className="detail-section">
                          <div className="detail-label">⚠️ Risques principaux</div>
                          <ul className="risks-list">
                            {idea.risks.map((r, j) => <li key={j}>{r}</li>)}
                          </ul>
                        </div>
                      )}

                      {idea.marketing && <DetailSection icon="📢" label="Stratégie marketing" content={idea.marketing} />}

                      {idea.first_steps && (
                        <div className="detail-section">
                          <div className="detail-label">🚀 Premiers pas concrets</div>
                          <div className="detail-box steps">{idea.first_steps}</div>
                        </div>
                      )}

                      {idea.scaling && <DetailSection icon="📈" label="Vision long terme" content={idea.scaling} />}

                      <button className={`idea-save ${isBusinessSaved(idea) ? 'saved' : ''}`} onClick={() => saveBusinessIdea(idea)}>
                        {isBusinessSaved(idea) ? '✅ Sauvegardée' : '🔖 Sauver cette idée'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          <button className="regenerate-btn" onClick={loadBusinessIdeas}>🔄 Générer 3 nouvelles idées</button>

          {savedBusiness.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <div className="filter-label">🔖 Mes idées sauvegardées ({savedBusiness.length})</div>
              {savedBusiness.map((idea, i) => (
                <div key={i} className="saved-card">
                  <div className="saved-card-head">
                    <span className="saved-card-emoji">{idea.emoji || '💡'}</span>
                    <span className="saved-card-title">{idea.title}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {businessError && <div className="banner-error">⚠️ Idées de secours affichées</div>}

      <button className="btn-primary" style={{ width: '100%', marginTop: 20 }} onClick={() => setView('home')}>← Retour aux leçons</button>
    </main>
  );
}

function DetailSection({ icon, label, content }) {
  return (
    <div className="detail-section">
      <div className="detail-label">{icon} {label}</div>
      <div className="detail-content">{content}</div>
    </div>
  );
}

/* ────────── SAVED VIEW ────────── */

function SavedView({ saved, reviewQueue, setView }) {
  return (
    <main className="page">
      <h2 className="page-title">📚 Mes faits sauvegardés</h2>
      {reviewQueue.length > 0 && (
        <div className="banner-info">🧠 {reviewQueue.length} fait{reviewQueue.length > 1 ? 's' : ''} en cycle de révision</div>
      )}
      {saved.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-emoji">🏗️</span>
          Aucun fait sauvegardé.
        </div>
      ) : saved.map((f, i) => {
        const rev = reviewQueue.find((r) => r.factTitle === f.title);
        return (
          <div key={i} className="saved-card">
            <div className="saved-card-head">
              <span className="saved-card-emoji">{f.emoji || '🔩'}</span>
              <span className="saved-card-title">{f.title}</span>
            </div>
            <p className="saved-card-body">{f.body}</p>
            <div className="saved-tags">
              <span className="saved-tag cat">{f.category}</span>
              <span className={`badge ${levelClass(f.level)}`} style={{ fontSize: 10 }}>{f.level}</span>
              {rev && <span className="saved-tag review">🧠 {rev.nextReviewDate}</span>}
            </div>
          </div>
        );
      })}
      <button className="btn-primary" style={{ width: '100%', marginTop: 20 }} onClick={() => setView('home')}>← Retour aux leçons</button>
    </main>
  );
}
