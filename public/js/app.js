import { LANG_CONFIG } from './i18n.js';
import { matchChangeStepCommand, parseCommand } from './commands.js';
import {
  isSpeechRecognitionSupported,
  speak,
  startListening,
  stopSpeaking
} from './speech.js';
import { DEMO_SCRIPTS } from './demo.js';

/**
 * Phases:
 * - 'language': Step 0 (Language selection)
 * - 'document': Document picker ("What do you want to write?")
 * - 'step':     Collecting answers[stepIndex] for activeDoc.steps
 * - 'confirm':  Summary & confirmation before drafting
 * - 'result':   Generated letter + next steps + disclaimer
 */
const state = {
  phase: 'language',
  language: 'en',
  documents: [],
  activeDoc: null, // fetched from GET /api/documents/:id
  stepIndex: 0,
  answers: {},
  departmentDisplay: '',
  authorities: [],
  draftResult: null,
  listening: false,
  readingLetter: false,
  activeRec: null,
  demoRunning: false,
  returnToConfirmAfterEdit: false
};

const els = {
  tagline: document.getElementById('tagline'),
  aiBadge: document.getElementById('ai-badge'),
  demoDocSelect: document.getElementById('demo-doc-select'),
  demoLangSelect: document.getElementById('demo-lang-select'),
  demoBtn: document.getElementById('demo-btn'),
  browserBanner: document.getElementById('browser-banner'),
  progressSteps: document.getElementById('progress-steps'),
  alertBox: document.getElementById('alert-box'),
  stepLanguage: document.getElementById('step-language'),
  stepDocument: document.getElementById('step-document'),
  docPickerTitle: document.getElementById('doc-picker-title'),
  docPickerSub: document.getElementById('doc-picker-sub'),
  docGrid: document.getElementById('doc-grid'),
  stepVoice: document.getElementById('step-voice'),
  stepResult: document.getElementById('step-result'),
  stepPill: document.getElementById('step-pill'),
  stepTitle: document.getElementById('step-title'),
  promptText: document.getElementById('prompt-text'),
  waveform: document.getElementById('waveform'),
  micBtn: document.getElementById('mic-btn'),
  micStatus: document.getElementById('mic-status'),
  rerecordBtn: document.getElementById('rerecord-btn'),
  transcriptText: document.getElementById('transcript-text'),
  deptPanel: document.getElementById('dept-panel'),
  deptSelect: document.getElementById('dept-select'),
  confirmDeptBtn: document.getElementById('confirm-dept-btn'),
  confirmPanel: document.getElementById('confirm-panel'),
  confirmSummary: document.getElementById('confirm-summary'),
  confirmYesBtn: document.getElementById('confirm-yes-btn'),
  editButtons: document.getElementById('edit-buttons'),
  typedForm: document.getElementById('typed-form'),
  typedInput: document.getElementById('typed-input'),
  typedSubmitBtn: document.getElementById('typed-submit-btn'),
  skipBtn: document.getElementById('skip-btn'),
  listenBtn: document.getElementById('listen-btn'),
  pdfBtn: document.getElementById('pdf-btn'),
  copyBtn: document.getElementById('copy-btn'),
  startOverBtn: document.getElementById('start-over-btn'),
  legalDisclaimer: document.getElementById('legal-disclaimer'),
  summaryHeading: document.getElementById('summary-heading'),
  plainSummary: document.getElementById('plain-summary'),
  letterHeading: document.getElementById('letter-heading'),
  rtiLetterText: document.getElementById('rti-letter-text'),
  nextStepsTitle: document.getElementById('next-steps-title'),
  nextStepsList: document.getElementById('next-steps-list'),
  feeDisclaimer: document.getElementById('fee-disclaimer'),
  privacyNote: document.getElementById('privacy-note')
};

function cfg() {
  return LANG_CONFIG[state.language] || LANG_CONFIG.en;
}

function showError(msg) {
  if (!msg) {
    els.alertBox.classList.add('hidden');
    els.alertBox.textContent = '';
    return;
  }
  els.alertBox.textContent = msg;
  els.alertBox.classList.remove('hidden');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderProgress() {
  const c = cfg();
  const docSteps = state.activeDoc?.steps || [];
  const items = [
    { key: 'language', label: c.navLabels.lang },
    { key: 'document', label: c.navLabels.doc },
    ...docSteps.map((s, idx) => ({
      key: `step-${idx}`,
      label: s.labels?.[state.language] || s.labels?.en || s.id
    })),
    { key: 'confirm', label: c.navLabels.confirm },
    { key: 'result', label: c.navLabels.result }
  ];

  let activeIdx = 0;
  if (state.phase === 'document') activeIdx = 1;
  else if (state.phase === 'step') activeIdx = 2 + state.stepIndex;
  else if (state.phase === 'confirm') activeIdx = 2 + docSteps.length;
  else if (state.phase === 'result') activeIdx = 3 + docSteps.length;

  els.progressSteps.innerHTML = '';
  items.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = 'progress-step';
    if (idx < activeIdx) li.classList.add('done');
    if (idx === activeIdx) li.classList.add('active');
    li.textContent = `${idx + 1}. ${item.label}`;
    els.progressSteps.appendChild(li);
  });
}

function applyLocaleUi() {
  const c = cfg();
  const ui = c.ui;
  els.tagline.textContent = ui.tagline;
  els.browserBanner.textContent = ui.browserBanner;
  els.demoBtn.textContent = ui.demoBtn;
  els.docPickerTitle.textContent = c.docPickerTitle;
  els.docPickerSub.textContent = c.docPickerSub;
  els.rerecordBtn.textContent = ui.reRecord;
  els.typedInput.placeholder = ui.typePlaceholder;
  els.typedSubmitBtn.textContent = ui.submitTyped;
  els.skipBtn.textContent = ui.skipBtn;
  els.confirmDeptBtn.textContent = ui.confirmDeptBtn;
  els.confirmYesBtn.textContent = ui.confirmBtn;
  els.listenBtn.textContent = state.readingLetter ? ui.stopAudioBtn : ui.listenBtn;
  els.pdfBtn.textContent = ui.pdfBtn;
  els.copyBtn.textContent = ui.copyBtn;
  els.startOverBtn.textContent = ui.startOverBtn;
  els.summaryHeading.textContent = ui.summaryHeading;
  els.letterHeading.textContent = ui.letterHeading;
  els.privacyNote.textContent = ui.privacyNote;
  els.legalDisclaimer.textContent = ui.disclaimer;
  els.micStatus.textContent = state.listening ? ui.listening : ui.tapToSpeak;
  renderDocumentCards();
  refreshStatusBadge();
}

async function refreshStatusBadge() {
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    const ui = cfg().ui;
    if (data.llmKeySet) {
      els.aiBadge.textContent = ui.aiOn;
      els.aiBadge.className = 'badge badge-on';
    } else {
      els.aiBadge.textContent = ui.aiOff;
      els.aiBadge.className = 'badge badge-muted';
    }
  } catch {
    els.aiBadge.textContent = cfg().ui.aiOff;
  }
}

async function loadDocuments() {
  try {
    const res = await fetch('/api/documents');
    const data = await res.json();
    state.documents = data.documents || [];
    renderDocumentCards();
  } catch {
    state.documents = [];
  }
}

function renderDocumentCards() {
  if (!els.docGrid) return;
  els.docGrid.innerHTML = '';
  for (const doc of state.documents) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'doc-card';
    btn.dataset.docId = doc.id;
    const title = doc.names?.[state.language] || doc.names?.en || doc.id;
    const desc = doc.descriptions?.[state.language] || doc.descriptions?.en || '';
    btn.setAttribute('aria-label', title);
    btn.innerHTML = `
      <div class="doc-card-head">
        <span class="doc-icon" aria-hidden="true">${escapeHtml(doc.icon || '📄')}</span>
        <span class="doc-title">${escapeHtml(title)}</span>
      </div>
      <span class="doc-desc">${escapeHtml(desc)}</span>
    `;
    btn.addEventListener('click', () => selectDocument(doc.id, { speakPrompt: true }));
    els.docGrid.appendChild(btn);
  }
}

async function loadAuthorities() {
  try {
    const res = await fetch('/api/authorities');
    const data = await res.json();
    state.authorities = data.authorities || [];
    populateDeptDropdown();
  } catch {
    state.authorities = [];
  }
}

function populateDeptDropdown() {
  els.deptSelect.innerHTML = '';
  for (const auth of state.authorities) {
    const opt = document.createElement('option');
    opt.value = auth.id;
    opt.textContent = auth.names?.[state.language] || auth.names?.en || auth.id;
    els.deptSelect.appendChild(opt);
  }
  if (state.answers.department) {
    els.deptSelect.value = state.answers.department;
  }
}

function setListeningUi(active) {
  state.listening = active;
  els.micBtn.classList.toggle('listening', active);
  els.micBtn.setAttribute('aria-pressed', String(active));
  els.waveform.classList.toggle('active', active);
  els.micStatus.textContent = active ? cfg().ui.listening : cfg().ui.tapToSpeak;
}

function stopListening() {
  if (state.activeRec) {
    state.activeRec.abort();
    state.activeRec = null;
  }
  setListeningUi(false);
}

function showPhase(phase) {
  state.phase = phase;
  els.stepLanguage.classList.toggle('hidden', phase !== 'language');
  els.stepDocument.classList.toggle('hidden', phase !== 'document');
  els.stepVoice.classList.toggle('hidden', phase !== 'step' && phase !== 'confirm');
  els.stepResult.classList.toggle('hidden', phase !== 'result');
  renderProgress();
}

async function selectLanguage(lang, { speakGreeting = true } = {}) {
  state.language = lang;
  applyLocaleUi();
  populateDeptDropdown();
  showPhase('document');
  if (speakGreeting && !state.demoRunning) {
    await speak(cfg().greeting, cfg().code);
  }
}

async function selectDocument(docId, { speakPrompt = true } = {}) {
  try {
    const res = await fetch(`/api/documents/${encodeURIComponent(docId)}`);
    if (!res.ok) throw new Error('Document fetch failed');
    state.activeDoc = await res.json();
    state.stepIndex = 0;
    state.answers = {};
    state.departmentDisplay = '';
    state.returnToConfirmAfterEdit = false;
    await goToStepIndex(0, { speakPrompt });
  } catch {
    showError(cfg().errors.generic);
  }
}

async function matchDepartmentForField(sourceText) {
  try {
    const res = await fetch('/api/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: sourceText, language: state.language })
    });
    const data = await res.json();
    const auth = data.authority;
    if (auth) {
      state.answers.department = auth.id;
      state.departmentDisplay = auth.names?.[state.language] || auth.names?.en || auth.id;
      return;
    }
  } catch {
    // fallback below
  }
  state.answers.department = 'general';
  state.departmentDisplay = 'District Collectorate / General Administration';
}

async function goToStepIndex(idx, { speakPrompt = true } = {}) {
  stopListening();
  stopSpeaking();
  showError('');

  const steps = state.activeDoc?.steps || [];
  if (idx >= steps.length) {
    await goToConfirm({ speakPrompt });
    return;
  }

  state.stepIndex = idx;
  showPhase('step');

  const step = steps[idx];
  const c = cfg();

  if (step.type === 'department' && step.matchFrom) {
    await matchDepartmentForField(state.answers[step.matchFrom] || '');
    populateDeptDropdown();
  }

  els.stepPill.textContent = c.stepOf(idx + 1, steps.length);
  els.stepTitle.textContent = step.labels?.[state.language] || step.labels?.en || step.id;
  els.deptPanel.classList.toggle('hidden', step.type !== 'department');
  els.confirmPanel.classList.add('hidden');
  els.skipBtn.classList.toggle('hidden', !step.optional);

  const existingVal =
    step.type === 'department' ? state.departmentDisplay : state.answers[step.id] || '';
  els.rerecordBtn.classList.toggle('hidden', idx !== 0 || !existingVal);
  els.typedInput.value = '';
  els.transcriptText.textContent = existingVal || '—';

  let prompt = step.prompt?.[state.language] || step.prompt?.en || '';
  if (step.type === 'department') {
    prompt = prompt.replace('{department}', state.departmentDisplay);
  }
  els.promptText.textContent = prompt;

  if (speakPrompt && !state.demoRunning) {
    await speak(prompt, c.code);
  }
}

async function goToConfirm({ speakPrompt = true } = {}) {
  stopListening();
  stopSpeaking();
  showError('');
  showPhase('confirm');

  const c = cfg();
  const steps = state.activeDoc?.steps || [];
  els.stepPill.textContent = c.navLabels.confirm;
  els.stepTitle.textContent = state.activeDoc?.names?.[state.language] || '';
  els.deptPanel.classList.add('hidden');
  els.confirmPanel.classList.remove('hidden');
  els.skipBtn.classList.add('hidden');
  els.rerecordBtn.classList.add('hidden');
  els.typedInput.value = '';
  els.transcriptText.textContent = '—';
  els.promptText.textContent = c.confirmPrompt;

  // Render summary rows dynamically
  els.confirmSummary.innerHTML = steps
    .map((s) => {
      const label = s.labels?.[state.language] || s.labels?.en || s.id;
      const val =
        s.type === 'department'
          ? state.departmentDisplay
          : state.answers[s.id] || c.notSpecified;
      return `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(val)}</dd>`;
    })
    .join('');

  // Render edit buttons dynamically for every step
  els.editButtons.innerHTML = '';
  steps.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-outline btn-sm';
    const label = s.labels?.[state.language] || s.labels?.en || s.id;
    btn.textContent = `${c.changePrefix} ${label}`;
    btn.addEventListener('click', () => {
      state.returnToConfirmAfterEdit = true;
      goToStepIndex(idx);
    });
    els.editButtons.appendChild(btn);
  });

  if (speakPrompt && !state.demoRunning) {
    await speak(c.confirmPrompt, c.code);
  }
}

async function handleUserInput(rawText, { isDemo = false } = {}) {
  const text = String(rawText || '').trim();
  if (!text) return;

  els.transcriptText.textContent = text;
  const cmd = parseCommand(text);
  const steps = state.activeDoc?.steps || [];

  if (state.phase === 'step') {
    const step = steps[state.stepIndex];
    if (!step) return;

    if (step.type === 'department') {
      if (cmd !== 'yes') {
        const lower = text.toLowerCase();
        const matched = state.authorities.find((a) => {
          const names = Object.values(a.names || {}).map((n) => n.toLowerCase());
          const kws = [
            ...(a.keywords?.en || []),
            ...(a.keywords?.hi || []),
            ...(a.keywords?.ml || [])
          ].map((k) => k.toLowerCase());
          return (
            names.some((n) => n.includes(lower) || lower.includes(n)) ||
            kws.some((k) => lower.includes(k))
          );
        });
        if (matched) {
          state.answers.department = matched.id;
          state.departmentDisplay = matched.names?.[state.language] || matched.names?.en;
        } else {
          state.answers.department = text;
          state.departmentDisplay = text;
        }
      }
    } else if (step.optional && cmd === 'skip') {
      state.answers[step.id] = '';
    } else {
      state.answers[step.id] = text;
    }

    if (state.returnToConfirmAfterEdit) {
      state.returnToConfirmAfterEdit = false;
      await goToConfirm({ speakPrompt: !isDemo });
      return;
    }
    await goToStepIndex(state.stepIndex + 1, { speakPrompt: !isDemo });
    return;
  }

  if (state.phase === 'confirm') {
    const changeStepId = matchChangeStepCommand(text, steps, state.language);
    if (changeStepId) {
      const idx = steps.findIndex((s) => s.id === changeStepId);
      if (idx >= 0) {
        state.returnToConfirmAfterEdit = true;
        await goToStepIndex(idx, { speakPrompt: !isDemo });
        return;
      }
    }
    if (cmd === 'confirm' || cmd === 'yes') {
      await generateLetter({ isDemo });
    }
  }
}

async function generateLetter({ isDemo = false } = {}) {
  try {
    const res = await fetch('/api/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        documentType: state.activeDoc?.id || 'rti',
        language: state.language,
        answers: state.answers
      })
    });
    if (!res.ok) throw new Error('Drafting failed');
    const data = await res.json();
    state.draftResult = data;

    els.plainSummary.textContent = data.summary || '';
    els.rtiLetterText.textContent = data.letterText || '';
    els.legalDisclaimer.textContent = data.disclaimer || cfg().ui.disclaimer;

    els.nextStepsTitle.textContent = data.nextSteps?.title || 'What happens next';
    els.nextStepsList.innerHTML = '';
    for (const item of data.nextSteps?.items || []) {
      const li = document.createElement('li');
      li.textContent = item;
      els.nextStepsList.appendChild(li);
    }
    els.feeDisclaimer.textContent = data.nextSteps?.note || '';

    showPhase('result');
    if (!isDemo) {
      await speak(cfg().readyPrompt, cfg().code);
    }
  } catch {
    showError(cfg().errors.generic);
  }
}

async function onMicClick() {
  if (state.listening) {
    stopListening();
    return;
  }

  if (!isSpeechRecognitionSupported()) {
    showError(cfg().ui.browserBanner);
    return;
  }

  stopSpeaking();
  showError('');
  setListeningUi(true);

  const handle = startListening({
    langCode: cfg().code,
    onInterim: (interimText) => {
      els.transcriptText.textContent = interimText || '…';
    },
    onNoSpeechRetry: () => {
      showError(cfg().errors.noSpeech);
      speak(cfg().errors.noSpeech, cfg().code);
    }
  });
  state.activeRec = handle;

  try {
    const finalText = await handle.promise;
    setListeningUi(false);
    state.activeRec = null;
    await handleUserInput(finalText);
  } catch (err) {
    setListeningUi(false);
    state.activeRec = null;
    if (err.code === 'aborted') return;

    const errs = cfg().errors;
    let msg = errs.generic;
    if (err.code === 'not-allowed' || err.code === 'service-not-allowed') {
      msg = errs.micDenied;
    } else if (err.code === 'no-speech') {
      msg = errs.noSpeech;
    } else if (err.code === 'network') {
      msg = errs.network;
    }
    showError(msg);
    await speak(msg, cfg().code);
  }
}

async function runDemoMode() {
  if (state.demoRunning) return;
  const docId = els.demoDocSelect.value || 'rti';
  const lang = els.demoLangSelect.value || 'ml';
  const script = DEMO_SCRIPTS[docId]?.[lang] || DEMO_SCRIPTS.rti.ml;

  state.demoRunning = true;
  els.demoBtn.disabled = true;

  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  try {
    resetState();
    await selectLanguage(lang, { speakGreeting: false });
    await pause(180);

    await selectDocument(docId, { speakPrompt: false });
    await pause(180);

    const steps = state.activeDoc?.steps || [];
    for (let i = 0; i < steps.length; i++) {
      const val = script[steps[i].id] || '';
      await handleUserInput(val, { isDemo: true });
      await pause(180);
    }

    await handleUserInput('confirm', { isDemo: true });
  } finally {
    state.demoRunning = false;
    els.demoBtn.disabled = false;
  }
}

function resetState() {
  stopListening();
  stopSpeaking();
  state.phase = 'language';
  state.activeDoc = null;
  state.stepIndex = 0;
  state.answers = {};
  state.departmentDisplay = '';
  state.draftResult = null;
  state.readingLetter = false;
  state.returnToConfirmAfterEdit = false;
  showError('');
}

// Event Listeners
document.querySelectorAll('.btn-lang').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectLanguage(btn.dataset.lang, { speakGreeting: true });
  });
});

els.micBtn.addEventListener('click', onMicClick);

els.rerecordBtn.addEventListener('click', () => {
  const step = state.activeDoc?.steps?.[state.stepIndex];
  if (step) state.answers[step.id] = '';
  els.transcriptText.textContent = '—';
  onMicClick();
});

els.typedForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = els.typedInput.value.trim();
  if (val) {
    els.typedInput.value = '';
    handleUserInput(val);
  }
});

els.skipBtn.addEventListener('click', () => {
  handleUserInput('skip');
});

els.confirmDeptBtn.addEventListener('click', () => {
  const selectedId = els.deptSelect.value;
  const auth = state.authorities.find((a) => a.id === selectedId);
  if (auth) {
    state.answers.department = auth.id;
    state.departmentDisplay = auth.names?.[state.language] || auth.names?.en;
  }
  if (state.returnToConfirmAfterEdit) {
    state.returnToConfirmAfterEdit = false;
    goToConfirm();
  } else {
    goToStepIndex(state.stepIndex + 1);
  }
});

els.confirmYesBtn.addEventListener('click', () => handleUserInput('confirm'));

els.listenBtn.addEventListener('click', async () => {
  if (state.readingLetter) {
    stopSpeaking();
    state.readingLetter = false;
    els.listenBtn.textContent = cfg().ui.listenBtn;
    return;
  }
  state.readingLetter = true;
  els.listenBtn.textContent = cfg().ui.stopAudioBtn;
  await speak(state.draftResult?.summary || '', cfg().code);
  if (state.readingLetter) {
    await speak(state.draftResult?.letterText || '', 'en-IN');
  }
  state.readingLetter = false;
  els.listenBtn.textContent = cfg().ui.listenBtn;
});

els.pdfBtn.addEventListener('click', () => {
  window.print();
});

els.copyBtn.addEventListener('click', async () => {
  const text = state.draftResult?.letterText || els.rtiLetterText.textContent;
  try {
    await navigator.clipboard.writeText(text);
    els.copyBtn.textContent = cfg().ui.copiedBtn;
    setTimeout(() => {
      els.copyBtn.textContent = cfg().ui.copyBtn;
    }, 2000);
  } catch {
    showError('Copy failed. Please select and copy the text manually.');
  }
});

els.startOverBtn.addEventListener('click', () => {
  resetState();
  showPhase('language');
});

els.demoBtn.addEventListener('click', runDemoMode);

// Initialize
(async function init() {
  if (!isSpeechRecognitionSupported()) {
    els.browserBanner.classList.remove('hidden');
  }
  await Promise.all([loadDocuments(), loadAuthorities()]);
  applyLocaleUi();
  showPhase('language');
})();
