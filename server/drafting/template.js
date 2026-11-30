import { findAuthority, matchDepartment } from '../matcher.js';

const INTENT_RULES = [
  {
    intent: 'amount',
    patterns: [
      'how much', 'cost', 'budget', 'fund', 'funds', 'amount', 'money', 'spent', 'sanction', 'estimate',
      'कितना', 'कितने', 'पैसा', 'पैसे', 'खर्च', 'बजट', 'राशि',
      'എത്ര', 'പണം', 'തുക', 'ചെലവ്', 'ബജറ്റ്', 'ഫണ്ട്'
    ],
    question: (topic) =>
      `Total funds sanctioned, released, and actually spent on ${topic}, along with certified copies of itemized expenditure bills/vouchers.`
  },
  {
    intent: 'when',
    patterns: [
      'when', 'date', 'how long', 'delay', 'pending', 'start', 'complete', 'completed', 'finish',
      'कब', 'तारीख', 'देरी', 'समय', 'कब तक', 'रुका',
      'എപ്പോൾ', 'തീയതി', 'കാലതാമസം', 'വൈകുന്നത്', 'പൂർത്തിയാകും'
    ],
    question: (topic) =>
      `Date of sanction/initiation, scheduled date of completion, and current official status on record regarding ${topic}.`
  },
  {
    intent: 'who',
    patterns: [
      'who', 'contractor', 'officer', 'engineer', 'responsible', 'agency', 'company', 'dealer',
      'कौन', 'ठेकेदार', 'अधिकारी', 'इंजीनियर', 'जिम्मेदार',
      'ആര്', 'കോൺട്രാക്ടർ', 'ഉദ്യോഗസ്ഥൻ', 'ചുമതല', 'ഏജൻസി'
    ],
    question: (topic) =>
      `Name and designation of the officer(s) responsible and details of the contractor/agency assigned for ${topic}, including work order copy.`
  },
  {
    intent: 'records',
    patterns: [
      'list', 'copy', 'copies', 'document', 'record', 'report', 'inspection', 'audit', 'details',
      'सूची', 'लिस्ट', 'कॉपी', 'नकल', 'कागज', 'दस्तावेज', 'रिपोर्ट', 'जांच',
      'ലിസ്റ്റ്', 'പട്ടിക', 'പകർപ്പ്', 'കോപ്പി', 'രേഖകൾ', 'റിപ്പോർട്ട്', 'പരിശോധന'
    ],
    question: (topic) =>
      `Certified copies of inspection reports, quality/audit records, and official files maintained in connection with ${topic}.`
  },
  {
    intent: 'action',
    patterns: [
      'complaint', 'action', 'grievance', 'why', 'reason', 'not working', 'broken', 'stopped', 'problem',
      'शिकायत', 'कार्रवाई', 'क्यों', 'खराब', 'बंद', 'समस्या',
      'പരാതി', 'നടപടി', 'എന്തുകൊണ്ട്', 'കേടായ', 'നിർത്തി', 'പ്രശ്നം'
    ],
    question: (topic) =>
      `Daily progress report and details of action taken on citizen complaints/representations received regarding ${topic}.`
  }
];

const TOPIC_TEMPLATES = {
  pwd: {
    label: 'road/public works in the concerned area',
    defaults: [
      'Certified copy of the work order, tender details, and name of the contractor/agency awarded the road repair/construction work.',
      'Total amount sanctioned and disbursed for the said work, along with the scheduled date of completion and current status.',
      'Copies of quality inspection reports and measurements recorded by the supervising engineer.'
    ]
  },
  water: {
    label: 'drinking water supply and pipeline maintenance',
    defaults: [
      'Official schedule and daily volume of drinking water supply sanctioned for the concerned locality/ward.',
      'Details of repair/maintenance works sanctioned for pipelines or water sources, including sanctioned budget and contractor details.',
      'Action taken report on complaints regarding irregular or contaminated water supply in the area.'
    ]
  },
  electricity: {
    label: 'electricity supply and billing/transformer maintenance',
    defaults: [
      'Record of power outages/faults logged in the concerned feeder/transformer during the specified period.',
      'Details of maintenance/replacement work sanctioned for the concerned transformer or power lines, including sanctioned cost.',
      'Action taken on consumer complaints regarding power disruption or billing discrepancies.'
    ]
  },
  civil_supplies: {
    label: 'public distribution system (PDS) and ration supply',
    defaults: [
      'Certified copy of the monthly stock allocation and distribution register for the concerned Fair Price Shop.',
      'Eligibility criteria and current status of pending/rejected ration card applications or quota revisions.',
      'Details of inspections conducted at the Fair Price Shop and action taken on complaints of short-supply or irregularities.'
    ]
  },
  social_justice: {
    label: 'social welfare pension and beneficiary disbursement',
    defaults: [
      'Current status and date-wise movement of the pension/welfare application on official record.',
      'Month-wise details of pension amounts sanctioned and disbursed to beneficiaries in the concerned ward/panchayat.',
      'Official reasons on record for any delay or stoppage in disbursement, along with the name/designation of the verifying officer.'
    ]
  },
  education: {
    label: 'government school facilities and educational schemes',
    defaults: [
      'Details of sanctioned vs. filled teaching/non-teaching posts and infrastructure grants received by the concerned school.',
      'Itemized expenditure and utilization certificates for school maintenance, mid-day meal, or scholarship funds.',
      'Copies of recent school inspection reports and action taken on parent/citizen complaints.'
    ]
  },
  health: {
    label: 'public hospital/health centre services and medicines',
    defaults: [
      'Sanctioned vs. actual availability of doctors, nursing staff, and essential medicines at the concerned health facility.',
      'Details of equipment/medicine procurement and funds utilized during the specified period.',
      'Action taken report on complaints regarding lack of medical staff, medicines, or emergency services.'
    ]
  },
  revenue: {
    label: 'land records and revenue certificates',
    defaults: [
      'Date-wise movement and current status of the concerned application/file for land record or certificate.',
      'Prescribed citizen-charter timeline for disposal of such applications and name/designation of the handling officer.',
      'Certified copies of any objection, field verification report, or order passed on the matter.'
    ]
  },
  municipality: {
    label: 'municipal sanitation, waste management, and civic amenities',
    defaults: [
      'Details of the sanitation/waste collection contract, assigned agency, and frequency of service for the concerned ward.',
      'Total funds sanctioned and spent on streetlight/drainage/sanitation maintenance in the area.',
      'Action taken on civic complaints registered regarding garbage accumulation or non-functional streetlights.'
    ]
  },
  police: {
    label: 'police complaint/FIR status and verification',
    defaults: [
      'Current status and date-wise action taken on the concerned complaint/FIR/verification request.',
      'Name and designation of the Investigating Officer (IO) assigned to the matter.',
      'Certified copy of the General Diary (GD) entry or inquiry closure/progress report, as permissible under the RTI Act.'
    ]
  },
  transport: {
    label: 'public transport services and RTO records',
    defaults: [
      'Approved route schedule, permit conditions, and number of trips mandated for the concerned public transport route.',
      'Current status and date-wise movement of the pending RTO application/license/registration request.',
      'Details of inspections or penalties imposed for route violations or service disruptions.'
    ]
  },
  agriculture: {
    label: 'agricultural subsidies, crop compensation, and farmer schemes',
    defaults: [
      'List of eligible beneficiaries and total compensation/subsidy amount sanctioned and disbursed in the concerned block/panchayat.',
      'Current status of pending farmer benefit/insurance claims and reasons on record for any delay.',
      'Details of seed/fertilizer stock allocation and distribution at the local agricultural centre.'
    ]
  },
  labour: {
    label: 'MGNREGA / labour welfare and wage payments',
    defaults: [
      'Certified copy of the muster roll, work measurement, and wage payment status for the concerned period.',
      'Details of pending wage arrears and official reasons on record for delay in disbursement.',
      'Name and designation of the officer responsible for verifying and releasing payments.'
    ]
  },
  environment: {
    label: 'environmental pollution control and clearances',
    defaults: [
      'Certified copies of consent-to-operate/environmental clearances granted to the concerned unit/activity.',
      'Copies of air/water/noise pollution inspection and monitoring reports conducted in the area.',
      'Action taken on citizen complaints regarding illegal dumping, tree felling, or industrial pollution.'
    ]
  },
  general: {
    label: 'the civic matter described by the applicant',
    defaults: [
      'Current official status and date-wise movement of the concerned file/grievance on record.',
      'Name and designation of the public servant(s) responsible for taking action on the matter.',
      'Certified copies of relevant orders, correspondence, and action-taken reports.'
    ]
  }
};

/**
 * Split transcript into clauses across English, Hindi, and Malayalam separators.
 * @param {string} transcript
 * @returns {string[]}
 */
function splitClauses(transcript) {
  return (transcript || '')
    .split(/[,.;।!?|\n]+|\b(?:and|but|also|because)\b|\s+(?:और|तथा|लेकिन|पर|एवं)\s+|\s+(?:എന്നും|പക്ഷേ|അതുപോലെ|കൂടാതെ)\s+/i)
    .map((c) => c.trim())
    .filter((c) => c.length > 2);
}

/**
 * Rule-based template drafting engine.
 * Always produces 3 to 5 precise, neutral, answerable RTI questions.
 * @param {string} transcript
 * @param {string} [language='en']
 * @param {string|object} [department]
 * @returns {Promise<string[]>}
 */
export async function draftQuestions(transcript, language = 'en', department = null) {
  let auth = null;
  if (department && typeof department === 'object' && department.id) {
    auth = department;
  } else if (typeof department === 'string' && department.trim()) {
    auth = findAuthority(department);
  }
  if (!auth) {
    auth = matchDepartment(transcript, language).authority;
  }

  const topicConfig = TOPIC_TEMPLATES[auth?.id] || TOPIC_TEMPLATES.general;
  const clauses = splitClauses(transcript);
  const fullText = (transcript || '').toLowerCase();

  const questions = [];
  const usedIntents = new Set();

  // Check clauses first, then full text, to detect user intents
  const targets = clauses.length > 0 ? [...clauses, fullText] : [fullText];
  for (const segment of targets) {
    const lower = segment.toLowerCase();
    for (const rule of INTENT_RULES) {
      if (usedIntents.has(rule.intent)) continue;
      if (rule.patterns.some((pat) => lower.includes(pat.toLowerCase()))) {
        usedIntents.add(rule.intent);
        questions.push(rule.question(topicConfig.label));
      }
    }
    if (questions.length >= 4) break;
  }

  // Ensure at least 3 sensible questions by filling from topic-specific defaults
  for (const defQ of topicConfig.defaults) {
    if (questions.length >= 5) break;
    if (!questions.includes(defQ) && questions.length < 3) {
      questions.push(defQ);
    }
  }

  // If still fewer than 3 (edge case), pad from topic defaults
  for (const defQ of topicConfig.defaults) {
    if (questions.length >= 3) break;
    if (!questions.includes(defQ)) {
      questions.push(defQ);
    }
  }

  return questions.slice(0, 5);
}

/**
 * Clean and format a raw user narrative into formal sentence form without inventing facts.
 * @param {string} narrative
 * @returns {string}
 */
export function polishNarrative(narrative) {
  const cleaned = String(narrative || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return /[.!?।]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}
