import { systemPrompt } from './systemPrompt.js';
import { callClaude } from './callClaude.js';

export const buildSummary = async (parsedJD, selectedProjects, projectBank, masterCV) => {
  const selectedProjectData = selectedProjects.map(sel =>
    projectBank.find(p => p.id === sel.projectId)
  );

  const prompt = `You are writing a CV summary for a product manager applying to a specific role. Write exactly 3 sentences (max 80 words total).

Rules:
- Sentence 1: identity + total years of experience + primary domain match with this role
- Sentence 2: strongest relevant achievement using the JD's exact language and keywords
- Sentence 3: what this candidate uniquely brings to what this company is building
- Never use: "passionate", "dynamic", "results-driven", "detail-oriented", "excited to"
- Must NOT sound like a template — write it for this specific company and role
- Return only the summary text, no quotes, no labels, no JSON wrapper

Candidate background:
Name: ${masterCV.name}
Experience: 7+ years across SaaS and D2C
Current role: ${masterCV.experience[0].role} at ${masterCV.experience[0].company}

JD Analysis:
${JSON.stringify(parsedJD, null, 2)}

Most relevant projects:
${JSON.stringify(selectedProjectData.slice(0, 3).map(p => ({
  title: p.title,
  metricsAndOutcomes: p.metricsAndOutcomes
})), null, 2)}`;

  return callClaude(systemPrompt, prompt, false);
};
