export const id = 'rti_appeal';
export const icon = '⚖️';

export const names = {
  en: 'RTI First Appeal',
  hi: 'आरटीआई प्रथम अपील',
  ml: 'വിവരാവകാശ ഒന്നാം അപ്പീൽ'
};

export const descriptions = {
  en: 'Challenge a delayed, incomplete, or rejected RTI reply under Section 19(1).',
  hi: '30 दिन में जवाब न मिलने या अधूरे/अस्वीकृत RTI जवाब के विरुद्ध अपील करें।',
  ml: '30 ദിവസത്തിനകം മറുപടി ലഭിക്കാത്തതോ അപൂർണ്ണമായതോ ആയ RTI-ക്ക് അപ്പീൽ നൽകുക.'
};

export const steps = [
  {
    id: 'originalDate',
    labels: { en: 'Original RTI Date', hi: 'मूल RTI तारीख', ml: 'ആദ്യ RTI തീയതി' },
    prompt: {
      en: 'What was the date of your original RTI application?',
      hi: 'आपके मूल आरटीआई आवेदन की तारीख क्या थी?',
      ml: 'നിങ്ങളുടെ ആദ്യ വിവരാവകാശ അപേക്ഷ നൽകിയ തീയതി എന്തായിരുന്നു?'
    },
    optional: false
  },
  {
    id: 'pioOrDept',
    labels: { en: 'PIO / Department', hi: 'PIO / विभाग', ml: 'PIO / വകുപ്പ്' },
    prompt: {
      en: 'What is the name of the Public Information Officer or department?',
      hi: 'जन सूचना अधिकारी (PIO) या विभाग का नाम क्या है?',
      ml: 'പബ്ലിക് ഇൻഫർമേഷൻ ഓഫീസറുടെ അല്ലെങ്കിൽ വകുപ്പിന്റെ പേര് എന്താണ്?'
    },
    optional: false
  },
  {
    id: 'grounds',
    labels: { en: 'What Happened', hi: 'क्या हुआ', ml: 'എന്താണ് സംഭവിച്ചത്' },
    prompt: {
      en: 'What happened? For example: no reply in 30 days, incomplete information, or rejected.',
      hi: 'क्या हुआ? जैसे: 30 दिनों में कोई जवाब नहीं मिला, अधूरी जानकारी मिली, या आवेदन खारिज कर दिया गया।',
      ml: 'എന്താണ് സംഭവിച്ചത്? ഉദാഹരണത്തിന്: 30 ദിവസമായിട്ടും മറുപടിയില്ല, അപൂർണ്ണമായ വിവരം, അല്ലെങ്കിൽ നിരസിച്ചു.'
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
        'Filing Window: File this First Appeal within 30 days of receiving the PIO reply, or within 30 days after the 30-day response deadline passed.',
        'Attach Copies: Enclose a copy of your original RTI application, fee receipt/postal proof, and any reply received from the PIO.',
        'Second Appeal: If you get no satisfactory order within 30–45 days, you may file a Second Appeal before the Central/State Information Commission.'
      ],
      note: 'Verify state-specific First Appeal rules and fee exemptions (usually no fee for central RTI appeals) before filing.'
    },
    hi: {
      title: 'आगे क्या होगा',
      items: [
        'अपील समयसीमा: आमतौर पर PIO के जवाब मिलने के 30 दिनों के भीतर, या 30-दिन की समयसीमा बीतने के बाद प्रथम अपील दाखिल की जाती है।',
        'दस्तावेज संलग्न करें: मूल आरटीआई आवेदन, शुल्क रसीद/डाक प्रमाण और यदि कोई जवाब मिला हो तो उसकी प्रति साथ लगाएं।',
        'द्वितीय अपील: 30–45 दिनों में संतोषजनक आदेश न मिलने पर आप राज्य/केंद्रीय सूचना आयोग में द्वितीय अपील कर सकते हैं।'
      ],
      note: 'दाखिल करने से पहले अपने राज्य के नियम और शुल्क विवरण जांच लें।'
    },
    ml: {
      title: 'അടുത്ത ഘട്ടങ്ങൾ',
      items: [
        'അപ്പീൽ സമയം: സാധാരണയായി PIO മറുപടി ലഭിച്ച് 30 ദിവസത്തിനകം, അല്ലെങ്കിൽ 30 ദിവസത്തെ സമയപരിധി കഴിഞ്ഞതിന് ശേഷം ഒന്നാം അപ്പീൽ നൽകാം.',
        'രേഖകൾ വയ്ക്കുക: ആദ്യ RTI അപേക്ഷയുടെ പകർപ്പ്, ഫീസ് രസീത്/തപാൽ രേഖ, ലഭിച്ച മറുപടി എന്നിവ ഒപ്പം വയ്ക്കുക.',
        'രണ്ടാം അപ്പീൽ: 30–45 ദിവസത്തിനകം തൃപ്തികരമായ ഉത്തരവ് ലഭിച്ചില്ലെങ്കിൽ സംസ്ഥാന/കേന്ദ്ര വിവരാവകാശ കമ്മീഷനിൽ രണ്ടാം അപ്പീൽ നൽകാം.'
      ],
      note: 'സമർപ്പിക്കുന്നതിന് മുമ്പ് നിങ്ങളുടെ സംസ്ഥാനത്തെ നിയമങ്ങൾ പരിശോധിക്കുക.'
    }
  };
  return boxes[language] || boxes.en;
}

export function buildLetter(answers = {}, language = 'en', extras = {}) {
  const dept = (answers.pioOrDept || '').trim() || '[Department / Public Authority Name]';
  const origDate = (answers.originalDate || '').trim() || '[Date of Original RTI]';
  const groundsText = (extras.polishedNarrative || answers.grounds || '').trim() ||
    'No reply was received from the Public Information Officer within the statutory period of 30 days.';
  const cleanName = (answers.name || '').trim() || '[Appellant Name]';
  const cleanAddress = (answers.address || '').trim() || '[Appellant Full Postal Address]';
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  const letterText = [
    'To,',
    'The First Appellate Authority (FAA),',
    dept,
    '[Office / Place, District, State]',
    '',
    'Subject: First Appeal under Section 19(1) of the Right to Information Act, 2005',
    '',
    'Sir / Madam,',
    '',
    `I, ${cleanName}, a citizen of India, had filed an RTI application dated ${origDate} before the Public Information Officer (PIO) of ${dept}.`,
    '',
    'Grounds for Appeal:',
    groundsText,
    '',
    'Relief Requested:',
    '1. Direct the concerned Public Information Officer (PIO) to provide complete, point-wise information free of cost within 15 days of receipt of this appeal order.',
    '2. Record reasons for delay/non-disclosure as per the provisions of the RTI Act, 2005.',
    '',
    'Enclosures: Copy of original RTI application dated ' + origDate + ', proof of dispatch/fee, and copy of PIO reply (if received).',
    '',
    'Appellant Details:',
    `Name: ${cleanName}`,
    `Address: ${cleanAddress}`,
    '',
    `Date: ${today}`,
    'Place: ____________________',
    '',
    'Signature of Appellant: ____________________'
  ].join('\n');

  const summaries = {
    en: `This First Appeal under Section 19(1) is addressed to the First Appellate Authority of ${dept} regarding your RTI dated ${origDate}. It states your grounds and requests the PIO to provide the information within a fixed timeframe.`,
    hi: `धारा 19(1) के तहत यह प्रथम अपील "${dept}" के प्रथम अपीलीय अधिकारी को आपकी दिनांक ${origDate} की आरटीआई के संबंध में है। इसमें देरी/अधूरे जवाब का कारण बताते हुए जानकारी उपलब्ध कराने की मांग की गई है।`,
    ml: `സെക്ഷൻ 19(1) പ്രകാരമുള്ള ഈ ഒന്നാം അപ്പീൽ "${dept}" ലെ ഫസ്റ്റ് അപ്പലേറ്റ് അതോറിറ്റിക്കുള്ളതാണ്. ${origDate} തീയതിയിലെ നിങ്ങളുടെ RTI അപേക്ഷയിൽ വിവരം നൽകാൻ PIO-യോട് നിർദ്ദേശിക്കണമെന്ന് ഇതിൽ ആവശ്യപ്പെടുന്നു.`
  };

  return {
    title: 'First Appeal under Section 19(1) of the Right to Information Act, 2005',
    bodySections: [
      { heading: 'Addressee', content: `The First Appellate Authority (FAA), ${dept}` },
      { heading: 'Original RTI Date', content: origDate },
      { heading: 'Grounds', content: groundsText }
    ],
    letterText,
    summary: summaries[language] || summaries.en,
    notes: 'Drafting aid, not legal advice. Verify rules for your state.',
    date: today
  };
}
