/**
 * Pre-scripted demo flows in English, Hindi, and Malayalam.
 * Runs the exact same state machine handlers as real voice/typed input.
 */
export const DEMO_SCRIPTS = {
  en: {
    language: 'en',
    problem: 'Our main road has huge potholes for six months, how much money was spent and who is the contractor?',
    deptReply: 'yes',
    period: 'January 2025 to November 2026',
    name: 'Aarav Sharma',
    address: '42 MG Road, Indiranagar, Bengaluru 560038',
    confirmReply: 'confirm'
  },
  hi: {
    language: 'hi',
    problem: 'हमारे मोहल्ले की सड़क पिछले आठ महीने से टूटी हुई है और गड्ढे हैं, कितना पैसा खर्च हुआ और ठेकेदार कौन है?',
    deptReply: 'हाँ',
    period: 'अप्रैल 2025 से अक्टूबर 2026',
    name: 'प्रिया वर्मा',
    address: 'मकान नंबर 18, नेहरू नगर, लखनऊ 226001',
    confirmReply: 'कन्फर्म'
  },
  ml: {
    language: 'ml',
    problem: 'ഞങ്ങളുടെ വാർഡിലെ റോഡിൽ വലിയ കുഴികളാണ്, അറ്റകുറ്റപ്പണിക്ക് എത്ര പണം ചെലവായി എന്നും കോൺട്രാക്ടർ ആരാണെന്നും അറിയണം.',
    deptReply: 'അതെ',
    period: '2025 - 2026',
    name: 'അനിൽ കുമാർ',
    address: 'ശ്രീനിലയം, പാലക്കാട് 678001',
    confirmReply: 'സ്ഥിരീകരിക്കുക'
  }
};
