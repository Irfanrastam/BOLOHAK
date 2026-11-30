/**
 * Pre-scripted demo flows for all 5 document types in English, Hindi, and Malayalam.
 * Runs the exact same state machine handlers as real voice/typed input.
 */
export const DEMO_SCRIPTS = {
  rti: {
    en: {
      problem: 'Our main road has huge potholes for six months, how much money was spent and who is the contractor?',
      department: 'yes',
      period: 'January 2025 to November 2026',
      name: 'Aarav Sharma',
      address: '42 MG Road, Indiranagar, Bengaluru 560038'
    },
    hi: {
      problem: 'हमारे मोहल्ले की सड़क पिछले आठ महीने से टूटी हुई है और गड्ढे हैं, कितना पैसा खर्च हुआ और ठेकेदार कौन है?',
      department: 'हाँ',
      period: 'अप्रैल 2025 से अक्टूबर 2026',
      name: 'प्रिया वर्मा',
      address: 'मकान नंबर 18, नेहरू नगर, लखनऊ 226001'
    },
    ml: {
      problem: 'ഞങ്ങളുടെ വാർഡിലെ റോഡിൽ വലിയ കുഴികളാണ്, അറ്റകുറ്റപ്പണിക്ക് എത്ര പണം ചെലവായി എന്നും കോൺട്രാക്ടർ ആരാണെന്നും അറിയണം.',
      department: 'അതെ',
      period: '2025 - 2026',
      name: 'അനിൽ കുമാർ',
      address: 'ശ്രീനിലയം, പാലക്കാട് 678001'
    }
  },
  rti_appeal: {
    en: {
      originalDate: '12 October 2026',
      pioOrDept: 'Public Works Department (PWD), Bengaluru',
      grounds: 'No reply was received within 30 days of filing the original RTI application.',
      name: 'Aarav Sharma',
      address: '42 MG Road, Indiranagar, Bengaluru 560038'
    },
    hi: {
      originalDate: '12 अक्टूबर 2026',
      pioOrDept: 'लोक निर्माण विभाग (PWD), लखनऊ',
      grounds: 'मूल आरटीआई आवेदन के 30 दिनों के भीतर कोई जवाब नहीं मिला।',
      name: 'प्रिया वर्मा',
      address: 'मकान नंबर 18, नेहरू नगर, लखनऊ 226001'
    },
    ml: {
      originalDate: '12 ഒക്ടോബർ 2026',
      pioOrDept: 'പൊതുമരാമത്ത് വകുപ്പ് (PWD), പാലക്കാട്',
      grounds: 'ആദ്യ വിവരാവകാശ അപേക്ഷ നൽകി 30 ദിവസം കഴിഞ്ഞിട്ടും മറുപടി ലഭിച്ചില്ല.',
      name: 'അനിൽ കുമാർ',
      address: 'ശ്രീനിലയം, പാലക്കാട് 678001'
    }
  },
  consumer: {
    en: {
      itemOrService: 'Smart LED Television 43 inch',
      seller: 'Metro Electronics Pvt Ltd',
      purchaseDate: '15 October 2026',
      amountPaid: 'Rs. 28,500',
      issue: 'The display stopped working within 10 days and the service centre has not repaired it.',
      relief: 'Full refund or immediate replacement',
      name: 'Meera Nair',
      address: '22 Lake View, Kochi 682011'
    },
    hi: {
      itemOrService: 'स्मार्ट एलईडी टीवी 43 इंच',
      seller: 'मेट्रो इलेक्ट्रॉनिक्स',
      purchaseDate: '15 अक्टूबर 2026',
      amountPaid: '28,500 रुपये',
      issue: 'खरीदने के 10 दिन के अंदर स्क्रीन खराब हो गई और कंपनी मरम्मत नहीं कर रही है।',
      relief: 'पूरा रिफंड या नया टीवी बदलकर दें',
      name: 'प्रिया वर्मा',
      address: 'मकान नंबर 18, नेहरू नगर, लखनऊ 226001'
    },
    ml: {
      itemOrService: 'സ്മാർട്ട് എൽഇഡി ടിവി 43 ഇഞ്ച്',
      seller: 'മെട്രോ ഇലക്ട്രോണിക്സ്',
      purchaseDate: '15 ഒക്ടോബർ 2026',
      amountPaid: '28,500 രൂപ',
      issue: 'വാങ്ങി 10 ദിവസത്തിനുള്ളിൽ ഡിസ്പ്ലേ കേടായി, സർവീസ് സെന്റർ നന്നാക്കിത്തരുന്നില്ല.',
      relief: 'പണം തിരികെ നൽകുക അല്ലെങ്കിൽ പുതിയത് നൽകുക',
      name: 'അനിൽ കുമാർ',
      address: 'ശ്രീനിലയം, പാലക്കാട് 678001'
    }
  },
  police: {
    en: {
      incidentType: 'Lost mobile phone',
      dateTime: '28 November 2026 at 5:30 PM',
      place: 'City Bus Stand, Ernakulam',
      narrative: 'My mobile phone went missing from my bag while boarding the bus at the main bus stand.',
      personsInvolved: 'skip',
      name: 'Rohan Menon',
      address: '14 Gandhi Nagar, Ernakulam 682020',
      phone: '9876543210'
    },
    hi: {
      incidentType: 'मोबाइल फ़ोन गुम होना',
      dateTime: '28 नवंबर 2026 शाम 5:30 बजे',
      place: 'चारबाग बस अड्डा, लखनऊ',
      narrative: 'बस में चढ़ते समय मेरे बैग से मेरा मोबाइल फ़ोन गायब हो गया।',
      personsInvolved: 'स्किप',
      name: 'राजेश गुप्ता',
      address: '25 आलमबाग, लखनऊ 226005',
      phone: '9876543210'
    },
    ml: {
      incidentType: 'മൊബൈൽ ഫോൺ നഷ്ടപ്പെടൽ',
      dateTime: '28 നവംബർ 2026 വൈകിട്ട് 5:30',
      place: 'പാലക്കാട് കെഎസ്ആർടിസി ബസ് സ്റ്റാൻഡ്',
      narrative: 'ബസ്സിൽ കയറുന്നതിനിടെ എന്റെ ബാഗിൽ നിന്ന് മൊബൈൽ ഫോൺ നഷ്ടപ്പെട്ടു.',
      personsInvolved: 'സ്കിപ്പ്',
      name: 'അനിൽ കുമാർ',
      address: 'ശ്രീനിലയം, പാലക്കാട് 678001',
      phone: '9876543210'
    }
  },
  grievance: {
    en: {
      problem: 'Streetlights are not working and garbage has not been collected for two weeks',
      location: 'Ward 14, Indiranagar 2nd Stage',
      sinceWhen: '14 November 2026',
      earlierComplaints: 'Called municipal helpline on 18 November 2026',
      actionWanted: 'Repair streetlights and resume daily garbage collection',
      name: 'Aarav Sharma',
      address: '42 MG Road, Indiranagar, Bengaluru 560038'
    },
    hi: {
      problem: 'हमारे वार्ड में पानी की पाइपलाइन टूटी है और गंदा पानी आ रहा है',
      location: 'वार्ड 8, नेहरू नगर, लखनऊ',
      sinceWhen: '14 नवंबर 2026 से',
      earlierComplaints: 'स्किप',
      actionWanted: 'पाइपलाइन की तुरंत मरम्मत और स्वच्छ पेयजल आपूर्ति',
      name: 'प्रिया वर्मा',
      address: 'मकान नंबर 18, नेहरू नगर, लखनऊ 226001'
    },
    ml: {
      problem: 'ഞങ്ങളുടെ പ്രദേശത്ത് കുടിവെള്ളം പൈപ്പ് പൊട്ടി വെള്ളം വരുന്നില്ല',
      location: 'വാർഡ് 12, കൽപ്പാത്തി, പാലക്കാട്',
      sinceWhen: '14 നവംബർ 2026 മുതൽ',
      earlierComplaints: 'സ്കിപ്പ്',
      actionWanted: 'പൊട്ടിയ പൈപ്പ് ഉടൻ നന്നാക്കി കുടിവെള്ള വിതരണം പുനഃസ്ഥാപിക്കുക',
      name: 'അനിൽ കുമാർ',
      address: 'ശ്രീനിലയം, പാലക്കാട് 678001'
    }
  }
};
