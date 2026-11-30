/**
 * Optional LLM drafting provider using an OpenAI-compatible chat completions API.
 * Used only when LLM_API_KEY is set; caller falls back to template provider on any error.
 */

/**
 * @param {string} transcript
 * @param {string} language
 * @param {string|object} department
 * @returns {Promise<string[]>}
 */
export async function draftQuestions(transcript, language = 'en', department = '') {
  const apiKey = (process.env.LLM_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('LLM_API_KEY is not set');
  }

  const baseUrl = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const model = (process.env.LLM_MODEL || 'gpt-4o-mini').trim();
  const deptName = typeof department === 'object' ? department?.names?.en || department?.id : department;

  const systemPrompt = [
    'You are an expert Indian Right to Information (RTI Act, 2005) drafting assistant.',
    'Given a citizen problem statement, generate ONLY a JSON array of 2 to 5 precise, neutral, answerable RTI questions in English.',
    'Rules:',
    '- Ask only for existing official records, dates, amounts, action-taken reports, or officer designations.',
    '- Do NOT include opinions, accusations, or "why" questions.',
    '- Return ONLY a raw JSON array of strings, with no markdown fences or extra text.'
  ].join('\n');

  const userPrompt = `Language: ${language}\nDepartment: ${deptName || 'General'}\nCitizen statement: ${transcript}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`LLM HTTP ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error('Empty LLM response');
    }

    const cleaned = content.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    if (
      !Array.isArray(parsed) ||
      parsed.length < 2 ||
      parsed.length > 5 ||
      !parsed.every((q) => typeof q === 'string' && q.trim().length > 5)
    ) {
      throw new Error('LLM output failed JSON array validation');
    }

    return parsed.map((q) => q.trim());
  } finally {
    clearTimeout(timeout);
  }
}
