import { systemPrompt } from './systemPrompt.js';
import { callClaude } from './callClaude.js';

export const rewriteBullets = async (selectedProjects, parsedJD, projectBank) => {
  const selectedProjectData = selectedProjects.map(sel => {
    const proj = projectBank.find(p => p.id === sel.projectId);
    return { ...proj, selectionReason: sel.selectionReason };
  });

  const prompt = `You are a CV bullet writer. Rewrite the provided bullets for this specific job description. Use the JD's language and keywords wherever they match.

Rules:
- Follow the format exactly: [Action Verb] + [Scope] + [Metric] + [Business Impact]
- Only use metrics that exist in the source data — never invent numbers
- Start with a strong past-tense action verb (Led, Designed, Shipped, Reduced, Built, Launched, Owned, Scaled, Drove, Improved)
- Never use: "Worked on", "Helped with", "Was responsible for", "Assisted in"
- 2-3 bullets per project, max 2 lines each
- Where the JD uses specific phrases (e.g. "customer lifecycle", "go-to-market"), mirror that language

Return only a JSON object where keys are projectIds and values are arrays of 2-3 rewritten bullet strings. No preamble, no markdown.

JD Analysis:
${JSON.stringify(parsedJD, null, 2)}

Selected Projects with source data:
${JSON.stringify(selectedProjectData.map(p => ({
  id: p.id,
  title: p.title,
  yourContribution: p.yourContribution,
  metricsAndOutcomes: p.metricsAndOutcomes,
  rawBullets: p.rawBullets,
  selectionReason: p.selectionReason
})), null, 2)}`;

  return callClaude(systemPrompt, prompt);
};
