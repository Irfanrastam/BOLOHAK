/**
 * Multilingual voice command map for BoloHak (English, Hindi, Malayalam).
 */
export const COMMAND_MAP = {
  yes: {
    en: ['yes', 'yeah', 'yep', 'ok', 'okay', 'correct', 'right', 'sure', 'proceed'],
    hi: ['हाँ', 'हां', 'जी', 'जी हाँ', 'सही', 'ठीक', 'ठीक है', 'हां जी'],
    ml: ['അതെ', 'ശരി', 'ഉവ്വ്', 'ശരിയാണ്', 'ഓക്കേ']
  },
  confirm: {
    en: ['confirm', 'submit', 'generate', 'done', 'create letter', 'looks good'],
    hi: ['कन्फर्म', 'पुष्टि', 'पुष्टि करें', 'बनाओ', 'तैयार', 'जमा करें'],
    ml: ['സ്ഥിരീകരിക്കുക', 'കൺഫേം', 'തയ്യാറാക്കൂ', 'ശരിയാണ്']
  },
  skip: {
    en: ['skip', 'next', 'none', 'no period', 'dont know', "don't know", 'pass'],
    hi: ['स्किप', 'छोड़ो', 'छोड़ें', 'आगे', 'पता नहीं', 'नहीं पता'],
    ml: ['സ്കിപ്പ്', 'ഒഴിവാക്കുക', 'അടുത്തത്', 'അറിയില്ല']
  },
  change_name: {
    en: ['change name', 'edit name', 'wrong name', 'update name'],
    hi: ['नाम बदलो', 'नाम बदलें', 'नाम सुधारें', 'नाम गलत'],
    ml: ['പേര് മാറ്റുക', 'പേര് തിരുത്തുക']
  },
  change_address: {
    en: ['change address', 'edit address', 'wrong address', 'update address'],
    hi: ['पता बदलो', 'पता बदलें', 'पता सुधारें', 'पता गलत'],
    ml: ['വിലാസം മാറ്റുക', 'വിലാസം തിരുത്തുക']
  },
  change_problem: {
    en: ['change problem', 'edit problem', 'wrong problem', 'change issue', 're-record'],
    hi: ['समस्या बदलो', 'समस्या बदलें', 'सवाल बदलो', 'समस्या सुधारें'],
    ml: ['പ്രശ്നം മാറ്റുക', 'പ്രശ്നം തിരുത്തുക']
  },
  change_phone: {
    en: ['change phone', 'edit phone', 'change number'],
    hi: ['फ़ोन बदलो', 'नंबर बदलो'],
    ml: ['ഫോൺ മാറ്റുക', 'നമ്പർ മാറ്റുക']
  },
  change_date: {
    en: ['change date', 'edit date'],
    hi: ['तारीख बदलो', 'तारीख बदलें'],
    ml: ['തീയതി മാറ്റുക']
  },
  change_place: {
    en: ['change place', 'edit place', 'change location'],
    hi: ['स्थान बदलो', 'जगह बदलो'],
    ml: ['സ്ഥലം മാറ്റുക']
  }
};

/**
 * Match a spoken or typed input against known commands across all 3 languages.
 * @param {string} input
 * @returns {string|null}
 */
export function parseCommand(input) {
  const text = (input || '').toLowerCase().trim();
  if (!text) return null;

  const order = [
    'change_name',
    'change_address',
    'change_problem',
    'change_phone',
    'change_date',
    'change_place',
    'confirm',
    'skip',
    'yes'
  ];

  for (const cmd of order) {
    const langGroups = COMMAND_MAP[cmd];
    for (const lang of ['en', 'hi', 'ml']) {
      for (const phrase of langGroups[lang]) {
        const p = phrase.toLowerCase();
        if (text === p || text.includes(p)) {
          return cmd;
        }
      }
    }
  }

  return null;
}

/**
 * Match a "change <step label>" voice command dynamically against current document steps.
 * @param {string} input
 * @param {Array<object>} steps
 * @param {string} language
 * @returns {string|null} step.id or null
 */
export function matchChangeStepCommand(input, steps = [], language = 'en') {
  const cmd = parseCommand(input);
  if (cmd && cmd.startsWith('change_')) {
    const target = cmd.replace('change_', '');
    const found = steps.find(
      (s) =>
        s.id.toLowerCase().includes(target) ||
        (s.labels?.en || '').toLowerCase().includes(target)
    );
    if (found) return found.id;
  }

  const lower = (input || '').toLowerCase();
  if (
    lower.includes('change ') ||
    lower.includes('edit ') ||
    lower.includes('बदल') ||
    lower.includes('മാറ്റുക')
  ) {
    for (const s of steps) {
      const lbl = (s.labels?.[language] || s.labels?.en || '').toLowerCase();
      if (lbl && lower.includes(lbl)) {
        return s.id;
      }
    }
  }

  return null;
}
