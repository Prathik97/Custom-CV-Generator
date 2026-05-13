export const assembleCV = (masterCV, parsedJD, selectedProjects, rewrittenBullets, summary, projectBank) => {
  const warnings = [];

  // Check for JD skills not covered by any selected project
  const allProjectSkills = selectedProjects.flatMap(sel => {
    const proj = projectBank.find(p => p.id === sel.projectId);
    return proj ? proj.skills : [];
  }).map(s => s.toLowerCase());

  parsedJD.mustHaveSkills?.forEach(skill => {
    const covered = allProjectSkills.some(s => s.includes(skill.toLowerCase()) || skill.toLowerCase().includes(s));
    if (!covered) {
      warnings.push(`JD mentions "${skill}" but no matching project was found. This section may appear weak.`);
    }
  });

  if (selectedProjects.length < 2) {
    warnings.push("Low match. Consider expanding your project bank.");
  }

  // Build experience sections using rewritten bullets mapped back to companies
  const experience = masterCV.experience.map(job => {
    // Find projects that belong to this company
    const companyProjects = selectedProjects
      .map(sel => projectBank.find(p => p.id === sel.projectId))
      .filter(p => p && p.company === job.company);

    if (companyProjects.length === 0) {
      return { ...job };
    }

    // Collect all rewritten bullets for this company's projects
    const bullets = companyProjects.flatMap(proj => {
      const projBullets = rewrittenBullets[proj.id];
      return projBullets || proj.rawBullets.slice(0, 2);
    });

    // Deduplicate bullets while preserving order
    const seen = new Set();
    const uniqueBullets = bullets.filter(b => {
      const key = b.slice(0, 40).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return { ...job, bullets: uniqueBullets };
  });

  // Reorder skills to put JD-matched skills first
  const jdSkills = [
    ...(parsedJD.mustHaveSkills || []),
    ...(parsedJD.niceToHaveSkills || [])
  ].map(s => s.toLowerCase());

  const allSkills = Object.values(masterCV.skills).flat();
  const matched = allSkills.filter(s => jdSkills.some(j => s.toLowerCase().includes(j) || j.includes(s.toLowerCase())));
  const unmatched = allSkills.filter(s => !matched.includes(s));
  const reorderedSkills = [...new Set([...matched, ...unmatched])];

  const avgScore = selectedProjects.length > 0
    ? Math.round(selectedProjects.reduce((sum, p) => sum + (p.relevanceScore || 0), 0) / selectedProjects.length)
    : 0;

  return {
    name: masterCV.name,
    title: masterCV.title,
    contact: masterCV.contact,
    summary,
    keyImpact: masterCV.keyImpact,
    experience,
    skills: reorderedSkills,
    education: masterCV.education,
    metadata: {
      jdTitle: parsedJD.roleTitle || "Role",
      companyType: parsedJD.companyType || "",
      generatedAt: new Date().toISOString(),
      matchScore: avgScore,
      selectedProjects: selectedProjects.map(s => ({
        id: s.projectId,
        reason: s.selectionReason,
        score: s.relevanceScore
      })),
      warnings
    }
  };
};
