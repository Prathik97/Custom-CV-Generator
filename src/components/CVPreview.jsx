export default function CVPreview({ cv, onRegenerate, onDownload, isDownloading }) {
  const { name, contact, summary, keyImpact, experience, skills, education, metadata } = cv;

  return (
    <div className="cv-preview-wrapper">
      {/* Sidebar: match info */}
      <aside className="cv-sidebar">
        <div className="match-score-card">
          <div className="score-ring">
            <svg viewBox="0 0 36 36" className="score-svg">
              <path className="score-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path
                className="score-fill"
                strokeDasharray={`${metadata.matchScore}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="score-number">{metadata.matchScore}</span>
          </div>
          <p className="score-label">Match Score</p>
        </div>

        <div className="sidebar-section">
          <h4>Role</h4>
          <p>{metadata.jdTitle}</p>
          {metadata.companyType && <p className="muted">{metadata.companyType}</p>}
        </div>

        <div className="sidebar-section">
          <h4>Projects Selected</h4>
          <ul className="project-list">
            {metadata.selectedProjects.map(p => (
              <li key={p.id}>
                <span className="proj-score">{p.score}</span>
                <span className="proj-reason">{p.reason?.slice(0, 60)}...</span>
              </li>
            ))}
          </ul>
        </div>

        {metadata.warnings.length > 0 && (
          <div className="sidebar-section warnings">
            <h4>Warnings</h4>
            {metadata.warnings.map((w, i) => (
              <p key={i} className="warning-item">⚠ {w}</p>
            ))}
          </div>
        )}

        <div className="sidebar-actions">
          <button className="btn-primary" onClick={onDownload} disabled={isDownloading}>
            {isDownloading ? 'Generating...' : 'Download .docx'}
          </button>
          <button className="btn-secondary" onClick={onRegenerate}>Regenerate</button>
        </div>
      </aside>

      {/* Main CV preview */}
      <div className="cv-document">
        <div className="cv-header">
          <h1 className="cv-name">{name}</h1>
          <div className="cv-contact">
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <span>|</span>
            <span>{contact.phone}</span>
            <span>|</span>
            <a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <span>|</span>
            <a href={contact.portfolio} target="_blank" rel="noreferrer">Portfolio</a>
          </div>
        </div>

        <CVSection title="Summary">
          <p className="cv-summary-text">{summary}</p>
        </CVSection>

        {keyImpact && keyImpact.length > 0 && (
          <CVSection title="Key Impact">
            <ul className="cv-bullets">
              {keyImpact.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </CVSection>
        )}

        <CVSection title="Work Experience">
          {experience.map((job, i) => (
            <div key={i} className="cv-job">
              <div className="cv-job-header">
                <span className="cv-company">{job.company}</span>
                <span className="cv-duration">{job.duration}</span>
              </div>
              <div className="cv-role">{job.role}{job.location ? ` — ${job.location}` : ''}</div>
              <ul className="cv-bullets">
                {job.bullets.map((b, j) => <li key={j}>{b}</li>)}
              </ul>
            </div>
          ))}
        </CVSection>

        <CVSection title="Skills & Tools">
          <p className="cv-skills">{Array.isArray(skills) ? skills.join(' · ') : ''}</p>
        </CVSection>

        <CVSection title="Education">
          {education.map((edu, i) => (
            <div key={i} className="cv-edu">
              <div className="cv-edu-inst">{edu.institution} <span className="cv-duration">({edu.year})</span></div>
              <div>{edu.degree}</div>
            </div>
          ))}
        </CVSection>
      </div>
    </div>
  );
}

function CVSection({ title, children }) {
  return (
    <div className="cv-section">
      <h3 className="cv-section-title">{title}</h3>
      <div className="cv-section-content">{children}</div>
    </div>
  );
}
