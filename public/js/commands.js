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
  }
};

/**
 * Match a spoken or typed input against known commands across all 3 languages.
 * @param {string} input
 * @returns {'yes'|'confirm'|'skip'|'change_name'|'change_address'|'change_problem'|null}
 */
export function parseCommand(input) {
  const text = (input || '').toLowerCase().trim();
  if (!text) return null;

  // Check multi-word change_* commands first so they aren't shadowed by 'yes'
  const order = ['change_name', 'change_address', 'change_problem', 'confirm', 'skip', 'yes'];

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
