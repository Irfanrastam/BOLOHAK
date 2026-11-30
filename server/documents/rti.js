import { buildRtiLetter } from '../drafting/index.js';

export const id = 'rti';
export const icon = '📜';

export const names = {
  en: 'RTI Application',
  hi: 'आरटीआई आवेदन (RTI)',
  ml: 'വിവരാവകാശ അപേക്ഷ (RTI)'
};

export const descriptions = {
  en: 'Request official records or action-taken info from a government office.',
  hi: 'सरकारी विभाग से आधिकारिक जानकारी या कार्रवाई की रिपोर्ट मांगें।',
  ml: 'സർക്കാർ ഓഫീസിൽ നിന്ന് ഔദ്യോഗിക വിവരങ്ങളോ നടപടി റിപ്പോർട്ടോ തേടുക.'
};

export const steps = [
  {
    id: 'problem',
    labels: { en: 'Problem', hi: 'समस्या', ml: 'പ്രശ്നം' },
    prompt: {
      en: 'Tell me your problem and what information you want.',
      hi: 'अपनी समस्या बताएं और आपको क्या जानकारी चाहिए?',
      ml: 'നിങ്ങളുടെ പ്രശ്നവും ആവശ്യമായ വിവരവും പറയുക.'
    },
    optional: false
  },
  {
    id: 'department',
    type: 'department',
    matchFrom: 'problem',
    labels: { en: 'Department', hi: 'विभाग', ml: 'വകുപ്പ്' },
    prompt: {
      en: 'We suggest {department}. Say yes, or say the department name.',
      hi: 'हमारा सुझाव है: {department}। हाँ बोलें, या विभाग का नाम बोलें।',
      ml: 'ഞങ്ങൾ നിർദ്ദേശിക്കുന്ന വകുപ്പ്: {department}. അതെ എന്ന് പറയുക, അല്ലെങ്കിൽ വകുപ്പിന്റെ പേര് പറയുക.'
    },
    optional: false
  },
  {
    id: 'period',
    labels: { en: 'Time Period', hi: 'अवधि', ml: 'കാലയളവ്' },
    prompt: {
      en: 'Which year or period is this about? You can also say skip.',
      hi: 'यह मामला किस वर्ष या अवधि का है? आप स्किप भी बोल सकते हैं।',
      ml: 'ഏത് വർഷത്തെയോ കാലയളവിലെയോ വിവരമാണ് വേണ്ടത്? ഒഴിവാക്കാൻ സ്കിപ്പ് എന്ന് പറയുക.'
    },
    optional: true
  },
  {
    id: 'name',
    labels: { en: 'Your Name', hi: 'आपका नाम', ml: 'പേര്' },
    prompt: {
      en: 'What is your name?',
      hi: 'आपका पूरा नाम क्या है?',
      ml: 'നിങ്ങളുടെ പേര് എന്താണ്?'
    },
    optional: false
  },
  {
    id: 'address',
    labels: { en: 'Address', hi: 'पता', ml: 'വിലാസം' },
    prompt: {
      en: 'What is your address?',
      hi: 'आपका पूरा पता क्या है?',
      ml: 'നിങ്ങളുടെ വിലാസം എന്താണ്?'
    },
    optional: false
  }
];

export function nextStepsBox(language = 'en') {
  const boxes = {
    en: {
      title: 'What happens next',
      items: [
        'Fee Payment: Pay Rs. 10 (verify for your state; BPL cardholders are exempt) via Postal Order, Court Fee Stamp, DD, or state RTI portal.',
        '30-Day Response: The Public Information Officer (PIO) must reply within 30 days of receiving your application.',
        'First Appeal: If you receive no reply within 30 days or an incomplete reply, file a First Appeal under Section 19(1) with the First Appellate Authority.'
      ],
      note: 'Fees and rules vary by state. Verify before filing.'
    },
    hi: {
      title: 'आगे क्या होगा',
      items: [
        'शुल्क भुगतान: ₹10 का आवेदन शुल्क (अपने राज्य के नियम जांचें; BPL कार्डधारकों को छूट है) पोस्टल ऑर्डर, कोर्ट फीस स्टाम्प या ऑनलाइन पोर्टल से जमा करें।',
        '30 दिन में जवाब: जन सूचना अधिकारी (PIO) को आवेदन मिलने के 30 दिनों के भीतर जवाब देना अनिवार्य है।',
        'प्रथम अपील: 30 दिनों में जवाब न मिलने या अधूरे जवाब पर धारा 19(1) के तहत प्रथम अपीलीय अधिकारी को अपील करें।'
      ],
      note: 'शुल्क और नियम राज्य के अनुसार बदल सकते हैं। जमा करने से पहले जांच लें।'
    },
    ml: {
      title: 'അടുത്ത ഘട്ടങ്ങൾ',
      items: [
        'ഫീസ് അടയ്ക്കൽ: ₹10 അപേക്ഷാ ഫീസ് (നിങ്ങളുടെ സംസ്ഥാനത്തെ നിയമം പരിശോധിക്കുക; BPL കാർഡുകാർക്ക് സൗജന്യമാണ്) കോർട്ട് ഫീ സ്റ്റാമ്പ്, പോസ്റ്റൽ ഓർഡർ അല്ലെങ്കിൽ പോർട്ടൽ വഴി അടയ്ക്കുക.',
        '30 ദിവസത്തിനുള്ളിൽ മറുപടി: അപേക്ഷ ലഭിച്ച് 30 ദിവസത്തിനുള്ളിൽ PIO മറുപടി നൽകേണ്ടതാണ്.',
        'ഒന്നാം അപ്പീൽ: 30 ദിവസത്തിനകം മറുപടി ലഭിച്ചില്ലെങ്കിൽ സെക്ഷൻ 19(1) പ്രകാരം ഒന്നാം അപ്പീൽ അധികാരിക്ക് അപ്പീൽ നൽകാം.'
      ],
      note: 'ഫീസും നിയമങ്ങളും സംസ്ഥാനം അനുസരിച്ച് മാറാം. സമർപ്പിക്കുന്നതിന് മുമ്പ് പരിശോധിക്കുക.'
    }
  };
  return boxes[language] || boxes.en;
}

export function buildLetter(answers = {}, language = 'en', extras = {}) {
  const result = buildRtiLetter({
    transcript: answers.problem || '',
    language,
    department: answers.department || '',
    name: answers.name || '',
    address: answers.address || '',
    period: answers.period || '',
    questions: extras.questions || []
  });

  return {
    title: 'Application under Section 6(1) of the Right to Information Act, 2005',
    bodySections: [
      { heading: 'Addressee', content: `The Public Information Officer (PIO), ${result.department.nameEn}` },
      { heading: 'Information Requested', content: result.questions }
    ],
    notes: 'Drafting aid, not legal advice. Verify rules for your state.',
    ...result
  };
}
