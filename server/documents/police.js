export const id = 'police';
export const icon = '🛡️';

export const names = {
  en: 'Police Complaint Letter',
  hi: 'पुलिस शिकायत पत्र',
  ml: 'പോലീസ് പരാതി കത്ത്'
};

export const descriptions = {
  en: 'Draft a factual complaint letter to the Station House Officer (SHO).',
  hi: 'थाना प्रभारी (SHO) को तथ्यपरक पुलिस शिकायत पत्र लिखें।',
  ml: 'സ്റ്റേഷൻ ഹൗസ് ഓഫീസർക്ക് (SHO) വസ്തുതാപരമായ പരാതി കത്ത് തയ്യാറാക്കുക.'
};

export const steps = [
  {
    id: 'incidentType',
    labels: { en: 'Type of Incident', hi: 'घटना का प्रकार', ml: 'സംഭവത്തിന്റെ തരം' },
    prompt: {
      en: 'What type of incident happened? For example: theft, lost phone, harassment, or fraud.',
      hi: 'किस प्रकार की घटना हुई? जैसे: चोरी, मोबाइल गुम होना, उत्पीड़न या धोखाधड़ी।',
      ml: 'ഏത് തരത്തിലുള്ള സംഭവമാണ് നടന്നത്? ഉദാഹരണത്തിന്: മോഷണം, ഫോൺ നഷ്ടപ്പെടൽ, ശല്യം, അല്ലെങ്കിൽ തട്ടിപ്പ്.'
    },
    optional: false
  },
  {
    id: 'dateTime',
    labels: { en: 'Date & Time', hi: 'तारीख और समय', ml: 'തീയതിയും സമയവും' },
    prompt: {
      en: 'When did the incident happen? State the date and approximate time.',
      hi: 'यह घटना कब हुई? तारीख और अनुमानित समय बताएं।',
      ml: 'എപ്പോഴാണ് സംഭവം നടന്നത്? തീയതിയും ഏകദേശ സമയവും പറയുക.'
    },
    optional: false
  },
  {
    id: 'place',
    labels: { en: 'Place', hi: 'स्थान', ml: 'സ്ഥലം' },
    prompt: {
      en: 'Where did the incident happen?',
      hi: 'यह घटना किस स्थान पर हुई?',
      ml: 'എവിടെയാണ് സംഭവം നടന്നത്?'
    },
    optional: false
  },
  {
    id: 'narrative',
    labels: { en: 'What Happened', hi: 'क्या हुआ', ml: 'എന്താണ് സംഭവിച്ചത്' },
    prompt: {
      en: 'Please state factually what happened.',
      hi: 'कृपया तथ्य के आधार पर बताएं कि क्या हुआ।',
      ml: 'എന്താണ് സംഭവിച്ചതെന്ന് വസ്തുതാപരമായി പറയുക.'
    },
    optional: false
  },
  {
    id: 'personsInvolved',
    labels: { en: 'Persons Involved', hi: 'शामिल व्यक्ति', ml: 'ഉൾപ്പെട്ട വ്യക്തികൾ' },
    prompt: {
      en: 'Names or descriptions of persons involved, if known. You can say skip if unknown.',
      hi: 'यदि ज्ञात हो तो शामिल व्यक्तियों के नाम या विवरण बताएं। न पता होने पर स्किप बोलें।',
      ml: 'അറിയാമെങ്കിൽ ഉൾപ്പെട്ട ആളുകളുടെ പേരോ വിവരണമോ പറയുക. അറിയില്ലെങ്കിൽ സ്കിപ്പ് എന്ന് പറയാം.'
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
  },
  {
    id: 'phone',
    labels: { en: 'Phone Number', hi: 'फ़ोन नंबर', ml: 'ഫോൺ നമ്പർ' },
    prompt: {
      en: 'What is your contact phone number?',
      hi: 'आपका संपर्क फ़ोन नंबर क्या है?',
      ml: 'നിങ്ങളുടെ ഫോൺ നമ്പർ എന്താണ്?'
    },
    optional: false
  }
];

export function nextStepsBox(language = 'en') {
  const boxes = {
    en: {
      title: 'What happens next',
      items: [
        'Get a Receipt: Submit two copies at the police station and ask for a stamped acknowledgment receipt or complaint/GD number.',
        'If Refused: If the station refuses to accept your complaint, you can approach the Superintendent of Police (SP) / DCP or send it by Registered Post.',
        'Online Portals & Emergencies: Many states provide online police complaint portals. For any immediate emergency, call 112.'
      ],
      note: 'This is a complaint letter, not an FIR. The police decide how to register it.'
    },
    hi: {
      title: 'आगे क्या होगा',
      items: [
        'रसीद प्राप्त करें: थाने में दो प्रतियां जमा करें और मुहर लगी पावती रसीद या शिकायत संख्या मांगें।',
        'यदि शिकायत न ली जाए: आप पुलिस अधीक्षक (SP/DCP) से संपर्क कर सकते हैं या रजिस्टर्ड डाक से शिकायत भेज सकते हैं।',
        'ऑनलाइन पोर्टल व आपातकाल: कई राज्यों में ऑनलाइन पुलिस शिकायत पोर्टल उपलब्ध हैं। किसी भी आपात स्थिति में 112 पर कॉल करें।'
      ],
      note: 'यह केवल एक शिकायत पत्र है, FIR नहीं। इसे किस रूप में दर्ज करना है, यह पुलिस तय करती है।'
    },
    ml: {
      title: 'അടുത്ത ഘട്ടങ്ങൾ',
      items: [
        'രസീത് വാങ്ങുക: പോലീസ് സ്റ്റേഷനിൽ രണ്ട് പകർപ്പുകൾ നൽകി സീൽ പതിപ്പിച്ച രസീതോ പരാതി നമ്പറോ ചോദിച്ചു വാങ്ങുക.',
        'നിരസിച്ചാൽ: സ്റ്റേഷൻ പരാതി സ്വീകരിക്കാൻ വിസമ്മതിച്ചാൽ പോലീസ് സൂപ്രണ്ടിനെ (SP/DCP) സമീപിക്കുകയോ രജിസ്റ്റേർഡ് തപാൽ വഴി അയക്കുകയോ ചെയ്യാം.',
        'ഓൺലൈൻ പോർട്ടലും അടിയന്തര സഹായവും: പല സംസ്ഥാനങ്ങളിലും ഓൺലൈൻ പരാതി പോർട്ടലുകൾ ഉണ്ട്. അടിയന്തര സാഹചര്യങ്ങളിൽ 112-ൽ വിളിക്കുക.'
      ],
      note: 'ഇത് ഒരു പരാതി കത്ത് മാത്രമാണ്, FIR അല്ല. ഇത് എങ്ങനെ രജിസ്റ്റർ ചെയ്യണമെന്ന് പോലീസ് തീരുമാനിക്കും.'
    }
  };
  return boxes[language] || boxes.en;
}

export function buildLetter(answers = {}, language = 'en', extras = {}) {
  const incident = (answers.incidentType || '').trim() || '[Type of Incident]';
  const dateTime = (answers.dateTime || '').trim() || '[Date and Time]';
  const place = (answers.place || '').trim() || '[Place of Incident]';
  const narrative = (extras.polishedNarrative || answers.narrative || '').trim() || '[Factual statement of incident]';
  const persons = (answers.personsInvolved || '').trim() || 'Not known / Not specified by complainant';
  const cleanName = (answers.name || '').trim() || '[Complainant Name]';
  const cleanAddress = (answers.address || '').trim() || '[Complainant Address]';
  const phone = (answers.phone || '').trim() || '[Phone Number]';
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  const letterText = [
    'To,',
    'The Station House Officer (SHO),',
    '[Police Station Name],',
    '[District, State]',
    '',
    `Subject: Complaint regarding ${incident} at ${place} on ${dateTime}`,
    '',
    'Sir / Madam,',
    '',
    `I, ${cleanName}, residing at ${cleanAddress} (Phone: ${phone}), wish to submit the following factual complaint for necessary action and registration:`,
    '',
    'Incident Details (as stated by complainant):',
    `- Nature of Incident: ${incident}`,
    `- Date and Time: ${dateTime}`,
    `- Place of Occurrence: ${place}`,
    `- Persons Involved (if known): ${persons}`,
    '',
    'Statement of Facts:',
    narrative,
    '',
    'Request:',
    'I kindly request that this complaint be registered on official record, an acknowledgment/complaint number be issued to me, and appropriate inquiry/action be taken as per law.',
    '',
    'Note: This is a complaint letter, not an FIR. The police decide how to register it.',
    '',
    'Complainant Details:',
    `Name: ${cleanName}`,
    `Address: ${cleanAddress}`,
    `Phone: ${phone}`,
    '',
    `Date: ${today}`,
    'Signature: ____________________'
  ].join('\n');

  const summaries = {
    en: `This factual police complaint letter is addressed to the Station House Officer (SHO) regarding "${incident}" on ${dateTime} at ${place}. Note: This is a complaint letter, not an FIR.`,
    hi: `यह तथ्यपरक पुलिस शिकायत पत्र थाना प्रभारी (SHO) को "${incident}" (${dateTime}, स्थान: ${place}) के संबंध में है। नोट: यह शिकायत पत्र है, FIR नहीं।`,
    ml: `"${incident}" (${dateTime}, സ്ഥലം: ${place}) സംബന്ധിച്ച് സ്റ്റേഷൻ ഹൗസ് ഓഫീസർക്ക് (SHO) നൽകുന്ന വസ്തുതാപരമായ പരാതി കത്താണിത്. കുറിപ്പ്: ഇത് പരാതി കത്താണ്, FIR അല്ല.`
  };

  return {
    title: `Police Complaint Letter — ${incident}`,
    bodySections: [
      { heading: 'Addressee', content: 'The Station House Officer (SHO)' },
      { heading: 'Incident', content: `${incident} | ${dateTime} | ${place}` },
      { heading: 'Statement of Facts', content: narrative }
    ],
    letterText,
    summary: summaries[language] || summaries.en,
    notes: 'This is a complaint letter, not an FIR. The police decide how to register it. Drafting aid, not legal advice.',
    date: today
  };
}
