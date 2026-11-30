export const id = 'consumer';
export const icon = '🛒';

export const names = {
  en: 'Consumer Complaint',
  hi: 'उपभोक्ता शिकायत',
  ml: 'ഉപഭോക്തൃ പരാതി'
};

export const descriptions = {
  en: 'Send a 15-day formal notice to a seller or service provider under Consumer Protection Act, 2019.',
  hi: 'दोषपूर्ण वस्तु या सेवा पर विक्रेता/कंपनी को 15 दिन का औपचारिक नोटिस भेजें।',
  ml: 'കേടായ സാധനത്തിനോ മോശം സേവനത്തിനോ വിൽപ്പനക്കാരന് 15 ദിവസത്തെ നോട്ടീസ് അയക്കുക.'
};

export const steps = [
  {
    id: 'itemOrService',
    labels: { en: 'Product / Service', hi: 'वस्तु या सेवा', ml: 'ഉൽപ്പന്നം / സേവനം' },
    prompt: {
      en: 'What product did you buy or what service did you take?',
      hi: 'आपने कौन सी वस्तु खरीदी या कौन सी सेवा ली थी?',
      ml: 'നിങ്ങൾ എന്താണ് വാങ്ങിയത് അല്ലെങ്കിൽ ഏത് സേവനമാണ് എടുത്തത്?'
    },
    optional: false
  },
  {
    id: 'seller',
    labels: { en: 'Seller / Company', hi: 'विक्रेता / कंपनी', ml: 'വിൽപ്പനക്കാരൻ / കമ്പനി' },
    prompt: {
      en: 'What is the name of the seller, shop, or company?',
      hi: 'विक्रेता, दुकान या कंपनी का नाम क्या है?',
      ml: 'വിൽപ്പനക്കാരന്റെയോ കടയുടെയോ കമ്പനിയുടെയോ പേര് എന്താണ്?'
    },
    optional: false
  },
  {
    id: 'purchaseDate',
    labels: { en: 'Date', hi: 'तारीख', ml: 'തീയതി' },
    prompt: {
      en: 'What was the date of purchase or service?',
      hi: 'खरीदारी या सेवा लेने की तारीख क्या थी?',
      ml: 'വാങ്ങിയതോ സേവനം എടുത്തതോ ആയ തീയതി എന്താണ്?'
    },
    optional: false
  },
  {
    id: 'amountPaid',
    labels: { en: 'Amount Paid', hi: 'भुगतान राशि', ml: 'നൽകിയ തുക' },
    prompt: {
      en: 'How much amount did you pay?',
      hi: 'आपने कितनी राशि का भुगतान किया?',
      ml: 'നിങ്ങൾ എത്ര തുക നൽകി?'
    },
    optional: false
  },
  {
    id: 'issue',
    labels: { en: 'What Went Wrong', hi: 'समस्या क्या है', ml: 'എന്താണ് പ്രശ്നം' },
    prompt: {
      en: 'Describe what went wrong with the product or service.',
      hi: 'वस्तु या सेवा में क्या खराबी या समस्या आई?',
      ml: 'ഉൽപ്പന്നത്തിലോ സേവനത്തിലോ എന്താണ് തെറ്റ് സംഭവിച്ചത്?'
    },
    optional: false
  },
  {
    id: 'relief',
    labels: { en: 'Resolution Wanted', hi: 'क्या समाधान चाहिए', ml: 'എന്താണ് പരിഹാരം വേണ്ടത്' },
    prompt: {
      en: 'What do you want: refund, replacement, repair, or compensation?',
      hi: 'आप क्या चाहते हैं: रिफंड (पैसे वापसी), रिप्लेसमेंट, मरम्मत या मुआवजा?',
      ml: 'നിങ്ങൾക്ക് എന്താണ് വേണ്ടത്: റീഫണ്ട്, മാറ്റിനൽകൽ, നന്നാക്കൽ, അതോ നഷ്ടപരിഹാരം?'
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
        'Keep Evidence: Save the original bill/invoice, payment receipt, warranty card, and clear photos/videos of the defect.',
        '15-Day Notice: Send this letter via email or Registered Post with Acknowledgment Due (RPAD) and wait 15 days.',
        'Escalate if Unresolved: Call the National Consumer Helpline at 1915, or file a formal complaint online with your District Consumer Commission via the e-Daakhil portal (edaakhil.nic.in).'
      ],
      note: 'Verify exact seller address, GST/order number, and jurisdiction before filing.'
    },
    hi: {
      title: 'आगे क्या होगा',
      items: [
        'सबूत सुरक्षित रखें: बिल/इनवॉइस, भुगतान रसीद, वारंटी कार्ड और खराबी की फोटो/वीडियो संभाल कर रखें।',
        '15 दिन का समय दें: यह नोटिस ईमेल या रजिस्टर्ड डाक (RPAD) से भेजें और 15 दिन प्रतीक्षा करें।',
        'समाधान न होने पर: राष्ट्रीय उपभोक्ता हेल्पलाइन 1915 पर कॉल करें या e-Daakhil पोर्टल (edaakhil.nic.in) के माध्यम से जिला उपभोक्ता आयोग में शिकायत दर्ज करें।'
      ],
      note: 'शिकायत दर्ज करने से पहले विक्रेता का सही पता और बिल विवरण अवश्य जांच लें।'
    },
    ml: {
      title: 'അടുത്ത ഘട്ടങ്ങൾ',
      items: [
        'തെളിവുകൾ സൂക്ഷിക്കുക: ബിൽ/ഇൻവോയ്സ്, പേയ്‌മെന്റ് രസീത്, വാറന്റി കാർഡ്, കേടുപാടുകളുടെ ഫോട്ടോ/വീഡിയോ എന്നിവ സൂക്ഷിക്കുക.',
        '15 ദിവസത്തെ നോട്ടീസ്: ഈ കത്ത് ഇമെയിൽ വഴിയോ രജിസ്റ്റേർഡ് തപാൽ വഴിയോ അയച്ച് 15 ദിവസം കാത്തിരിക്കുക.',
        'പരിഹാരമില്ലെങ്കിൽ: ദേശീയ ഉപഭോക്തൃ ഹെൽപ്പ്‌ലൈൻ 1915-ൽ വിളിക്കുക, അല്ലെങ്കിൽ e-Daakhil പോർട്ടൽ (edaakhil.nic.in) വഴി ജില്ലാ ഉപഭോക്തൃ കമ്മീഷനിൽ പരാതി നൽകുക.'
      ],
      note: 'സമർപ്പിക്കുന്നതിന് മുമ്പ് വിൽപ്പനക്കാരന്റെ വിലാസവും ബിൽ വിവരങ്ങളും പരിശോധിക്കുക.'
    }
  };
  return boxes[language] || boxes.en;
}

export function buildLetter(answers = {}, language = 'en', extras = {}) {
  const seller = (answers.seller || '').trim() || '[Seller / Company Name]';
  const item = (answers.itemOrService || '').trim() || '[Product / Service]';
  const date = (answers.purchaseDate || '').trim() || '[Date of Purchase/Service]';
  const amount = (answers.amountPaid || '').trim() || '[Amount Paid]';
  const issueText = (extras.polishedNarrative || answers.issue || '').trim() || '[Description of defect/deficiency]';
  const relief = (answers.relief || '').trim() || 'refund / replacement';
  const cleanName = (answers.name || '').trim() || '[Complainant Name]';
  const cleanAddress = (answers.address || '').trim() || '[Complainant Address]';
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  const letterText = [
    'To,',
    'The Manager / Grievance Officer,',
    seller,
    '[Seller / Company Office Address]',
    '',
    `Subject: Formal Consumer Complaint and 15-Day Notice under the Consumer Protection Act, 2019 — ${item}`,
    '',
    'Sir / Madam,',
    '',
    `I, ${cleanName}, wish to bring to your notice a deficiency in service / defect in goods purchased from ${seller} on ${date} for an amount of ${amount}.`,
    '',
    'Details of Purchase / Service:',
    `- Product / Service: ${item}`,
    `- Date of Transaction: ${date}`,
    `- Amount Paid: ${amount}`,
    '',
    'Nature of Grievance:',
    issueText,
    '',
    'Relief Sought:',
    `Under the provisions of the Consumer Protection Act, 2019, I request you to provide the following resolution within 15 days of receipt of this notice: ${relief}.`,
    '',
    'Please note that if this grievance is not resolved within 15 days, I shall be constrained to approach the National Consumer Helpline (1915) and file a formal complaint before the appropriate Consumer Disputes Redressal Commission.',
    '',
    'Complainant Details:',
    `Name: ${cleanName}`,
    `Address: ${cleanAddress}`,
    '',
    `Date: ${today}`,
    'Signature: ____________________'
  ].join('\n');

  const summaries = {
    en: `This formal consumer notice is addressed to ${seller} regarding ${item} (${amount}, dated ${date}). It gives a 15-day deadline to resolve the issue (${relief}) under the Consumer Protection Act, 2019.`,
    hi: `यह औपचारिक उपभोक्ता शिकायत नोटिस "${seller}" को "${item}" (${amount}, तारीख ${date}) के संबंध में है। इसमें उपभोक्ता संरक्षण अधिनियम, 2019 के तहत 15 दिनों के भीतर "${relief}" की मांग की गई है।`,
    ml: `ഉപഭോക്തൃ സംരക്ഷണ നിയമം 2019 പ്രകാരം "${seller}"-ന് അയക്കുന്ന ഈ 15 ദിവസത്തെ നോട്ടീസ് "${item}" (${amount}, തീയതി ${date}) സംബന്ധിച്ചാണ്. "${relief}" ആവശ്യപ്പെടുന്നു.`
  };

  return {
    title: `Consumer Complaint and 15-Day Notice — ${item}`,
    bodySections: [
      { heading: 'Addressee', content: seller },
      { heading: 'Transaction', content: `${item} | ${date} | ${amount}` },
      { heading: 'Grievance', content: issueText },
      { heading: 'Relief Sought', content: relief }
    ],
    letterText,
    summary: summaries[language] || summaries.en,
    notes: 'Drafting aid, not legal advice. Verify rules for your state.',
    date: today
  };
}
