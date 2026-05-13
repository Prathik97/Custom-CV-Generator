import { systemPrompt } from './systemPrompt.js';
import { callClaude } from './callClaude.js';

export const selectProjects = async (parsedJD, projectBank) => {
  const prompt = `You are a CV strategist. Given this JD analysis and project bank, select the 4-5 most relevant projects. Score each against: skill match (40%), domain relevance (30%), seniority fit (20%), recency (10%).

Rules:
- Never include more than 5 projects
- If roleType is "leadership", prioritise projects where the candidate led a team or drove cross-functional alignment
- If roleType is "IC", prioritise projects with deep technical ownership and shipped outcomes
- Drop any project with zero keyword or domain overlap

Return only a JSON array of objects with keys: projectId, selectionReason, relevanceScore (0-100). No preamble, no markdown.

JD Analysis:
${JSON.stringify(parsedJD, null, 2)}

Project Bank:
${JSON.stringify(projectBank.map(p => ({
  id: p.id,
  title: p.title,
  company: p.company,
  duration: p.duration,
  domain: p.domain,
  skills: p.skills,
  problemStatement: p.problemStatement,
  metricsAndOutcomes: p.metricsAndOutcomes,
  teamSize: p.teamSize
})), null, 2)}`;

  return callClaude(systemPrompt, prompt);
};
