import { systemPrompt } from './systemPrompt.js';
import { callClaude } from './callClaude.js';

export const parseJD = async (jdText) => {
  const prompt = `You are a JD parser. Extract structured signals from this job description. Return only a valid JSON object with these exact keys: roleTitle, seniorityLevel, roleType, companyType, mustHaveSkills, niceToHaveSkills, domainKeywords, toneSignals, redFlags.

seniorityLevel must be one of: junior, mid, senior, lead, head
roleType must be one of: IC, leadership

No preamble, no markdown, no code fences. Return raw JSON only.

Job Description:
${jdText}`;

  return callClaude(systemPrompt, prompt);
};
