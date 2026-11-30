import { matchDepartment } from '../matcher.js';

export const id = 'grievance';
export const icon = '📢';

export const names = {
  en: 'Public Grievance Letter',
  hi: 'जन शिकायत पत्र',
  ml: 'പൊതു പരാതി കത്ത്'
};

export const descriptions = {
  en: 'Report a civic or public service issue to the concerned government authority.',
  hi: 'नागरिक या सरकारी सेवा से जुड़ी समस्या संबंधित विभाग को भेजें।',
  ml: 'പൊതുസേവനങ്ങളുമായി ബന്ധപ്പെട്ട പ്രശ്നങ്ങൾ ബന്ധപ്പെട്ട അധികാരിയെ അറിയിക്കുക.'
};

export const steps = [
  {
    id: 'problem',
    labels: { en: 'Problem', hi: 'समस्या', ml: 'പ്രശ്നം' },
    prompt: {
      en: 'What is the public problem you want to report?',
      hi: 'आप किस सार्वजनिक समस्या की शिकायत करना चाहते हैं?',
      ml: 'നിങ്ങൾ റിപ്പോർട്ട് ചെയ്യാൻ ആഗ്രഹിക്കുന്ന പൊതു പ്രശ്നം എന്താണ്?'
    },
    optional: false
  },
  {
    id: 'location',
    labels: { en: 'Location', hi: 'स्थान', ml: 'സ്ഥലം' },
    prompt: {
      en: 'Where is this problem located? Mention street, ward, or village.',
      hi: 'यह समस्या कहाँ है? गली, वार्ड या गाँव का नाम बताएं।',
      ml: 'ഈ പ്രശ്നം എവിടെയാണ്? തെരുവ്, വാർഡ് അല്ലെങ്കിൽ ഗ്രാമം പറയുക.'
    },
    optional: false
  },
  {
    id: 'sinceWhen',
    labels: { en: 'Since When', hi: 'कब से', ml: 'എപ്പോൾ മുതൽ' },
    prompt: {
      en: 'Since when has this problem been happening?',
      hi: 'यह समस्या कब से चल रही है?',
      ml: 'എപ്പോൾ മുതലാണ് ഈ പ്രശ്നം നിലനിൽക്കുന്നത്?'
    },
    optional: false
  },
  {
    id: 'earlierComplaints',
    labels: { en: 'Earlier Complaints', hi: 'पिछली शिकायतें', ml: 'മുൻ പരാതികൾ' },
    prompt: {
      en: 'Have you made any earlier complaints? You can say skip if none.',
      hi: 'क्या आपने पहले कोई शिकायत की है? यदि नहीं, तो स्किप बोलें।',
      ml: 'നിങ്ങൾ മുമ്പ് പരാതി നൽകിയിട്ടുണ്ടോ? ഇല്ലെങ്കിൽ സ്കിപ്പ് എന്ന് പറയാം.'
    },
    optional: true
  },
  {
    id: 'actionWanted',
    labels: { en: 'Action Wanted', hi: 'क्या कार्रवाई चाहिए', ml: 'എന്ത് നടപടി വേണം' },
    prompt: {
      en: 'What action do you want the department to take?',
      hi: 'आप विभाग से क्या कार्रवाई चाहते हैं?',
      ml: 'വകുപ്പിൽ നിന്ന് നിങ്ങൾ എന്ത് നടപടിയാണ് പ്രതീക്ഷിക്കുന്നത്?'
    },
    optional: false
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
        'Get Acknowledgment: Keep a copy of this letter and get a dated stamp or grievance reference number when submitting.',
        'Follow Up in 15 Days: If no action is taken within 15 days, escalate to the higher supervisory officer.',
        'Online Portals & RTI: Use the CPGRAMS portal (pgportal.gov.in) for central government matters or your state grievance portal. If there is still no response, file an RTI application asking for action taken.'
      ],
      note: 'Verify the exact local office address and jurisdiction before submitting.'
    },
    hi: {
      title: 'आगे क्या होगा',
      items: [
        'पावती लें: इस पत्र की एक प्रति अपने पास रखें और जमा करते समय तारीख सहित मुहर या शिकायत नंबर लें।',
        '15 दिन बाद फॉलो-अप: यदि 15 दिनों में कार्रवाई न हो, तो वरिष्ठ अधिकारी से संपर्क करें।',
        'ऑनलाइन पोर्टल व RTI: केंद्र सरकार के मामलों के लिए CPGRAMS (pgportal.gov.in) या राज्य शिकायत पोर्टल का उपयोग करें। जवाब न मिलने पर कार्रवाई जानने के लिए RTI दाखिल करें।'
      ],
      note: 'जमा करने से पहले संबंधित कार्यालय का सही पता जांच लें।'
    },
    ml: {
      title: 'അടുത്ത ഘട്ടങ്ങൾ',
      items: [
        'രസീത് വാങ്ങുക: കത്തിന്റെ പകർപ്പ് സൂക്ഷിക്കുകയും സമർപ്പിക്കുമ്പോൾ തീയതിയും സീലും അല്ലെങ്കിൽ റഫറൻസ് നമ്പറും വാങ്ങുകയും ചെയ്യുക.',
        '15 ദിവസത്തിന് ശേഷം തുടർനടപടി: 15 ദിവസത്തിനകം നടപടിയില്ലെങ്കിൽ മേലുദ്യോഗസ്ഥനെ സമീപിക്കുക.',
        'ഓൺലൈൻ പോർട്ടലും RTI-യും: കേന്ദ്ര സർക്കാർ വിഷയങ്ങൾക്ക് CPGRAMS (pgportal.gov.in) അല്ലെങ്കിൽ സംസ്ഥാന പരാതി പോർട്ടൽ ഉപയോഗിക്കുക. മറുപടിയില്ലെങ്കിൽ അടുത്ത ഘട്ടമായി RTI നൽകാം.'
      ],
      note: 'സമർപ്പിക്കുന്നതിന് മുമ്പ് ഓഫീസിന്റെ ശരിയായ വിലാസം പരിശോധിക്കുക.'
    }
  };
  return boxes[language] || boxes.en;
}

export function buildLetter(answers = {}, language = 'en', extras = {}) {
  const problemRaw = (answers.problem || '').trim();
  const matched = matchDepartment(problemRaw, language);
  const auth = matched.authority;
  const deptEn = auth?.names?.en || 'District Collectorate / General Administration';
  const deptLocal = auth?.names?.[language] || deptEn;
  const officePlaceholder = auth?.officePlaceholder || '[Office / Place, District, State]';

  const location = (answers.location || '').trim() || '[Location / Ward / Village]';
  const sinceWhen = (answers.sinceWhen || '').trim() || '[Duration / Start Date]';
  const earlier = (answers.earlierComplaints || '').trim() || 'None / Not specified';
  const actionWanted = (answers.actionWanted || '').trim() || 'Immediate inspection and resolution of the grievance';
  const problemText = (extras.polishedNarrative || problemRaw || '[Description of grievance]').trim();
  const cleanName = (answers.name || '').trim() || '[Citizen Name]';
  const cleanAddress = (answers.address || '').trim() || '[Citizen Address]';
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  const letterText = [
    'To,',
    'The Head of Office / Grievance Redressal Officer,',
    deptEn,
    officePlaceholder,
    '',
    `Subject: Public Grievance regarding ${problemRaw.slice(0, 75) || 'civic issue'} at ${location}`,
    '',
    'Sir / Madam,',
    '',
    `I, ${cleanName}, a resident of ${cleanAddress}, wish to draw your urgent attention to the following public grievance:`,
    '',
    'Grievance Details:',
    `- Location: ${location}`,
    `- Persisting Since: ${sinceWhen}`,
    `- Earlier Complaints: ${earlier}`,
    '',
    'Description of Problem:',
    problemText,
    '',
    'Action Requested:',
    actionWanted,
    '',
    'I kindly request you to look into this matter, initiate necessary corrective action, and inform me of the action taken within 15 days.',
    '',
    'Applicant Details:',
    `Name: ${cleanName}`,
    `Address: ${cleanAddress}`,
    '',
    `Date: ${today}`,
    'Signature: ____________________'
  ].join('\n');

  const summaries = {
    en: `This public grievance letter is addressed to ${deptLocal} regarding the issue at ${location} (since ${sinceWhen}). It requests: ${actionWanted}.`,
    hi: `यह जन शिकायत पत्र "${deptLocal}" को ${location} में ${sinceWhen} से चल रही समस्या के संबंध में है। इसमें "${actionWanted}" की मांग की गई है।`,
    ml: `${location}-ൽ ${sinceWhen} മുതൽ നിലനിൽക്കുന്ന പ്രശ്നത്തെക്കുറിച്ച് "${deptLocal}"-ന് നൽകുന്ന പൊതു പരാതി കത്താണിത്. "${actionWanted}" എന്നതാണ് ആവശ്യം.`
  };

  return {
    title: `Public Grievance Letter — ${deptEn}`,
    department: {
      id: auth.id,
      nameEn: deptEn,
      nameLocal: deptLocal,
      officePlaceholder
    },
    bodySections: [
      { heading: 'Addressee', content: deptEn },
      { heading: 'Location & Duration', content: `${location} (since ${sinceWhen})` },
      { heading: 'Problem', content: problemText },
      { heading: 'Action Requested', content: actionWanted }
    ],
    letterText,
    summary: summaries[language] || summaries.en,
    notes: 'Drafting aid, not legal advice. Verify rules for your state.',
    date: today
  };
}
