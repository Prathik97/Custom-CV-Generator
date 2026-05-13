import { useState } from 'react';

export default function JDInput({ onGenerate, onTestMode, isGenerating }) {
  const [jdText, setJdText] = useState('');
  const wordCount = jdText.trim().split(/\s+/).filter(Boolean).length;
  const tooShort = jdText.trim().length > 0 && wordCount < 100;

  const handleGenerate = () => {
    if (!jdText.trim() || isGenerating) return;
    onGenerate(jdText.trim());
  };

  return (
    <div className="jd-input-section">
      <div className="section-header">
        <h2>Paste Job Description</h2>
        <p className="section-sub">The agent will parse it, select your best-fit projects, rewrite bullets, and build a tailored CV.</p>
      </div>

      <div className="textarea-wrapper">
        <textarea
          className={`jd-textarea ${tooShort ? 'warn' : ''}`}
          value={jdText}
          onChange={e => setJdText(e.target.value)}
          placeholder="Paste the full job description here..."
          rows={16}
          disabled={isGenerating}
        />
        <div className="textarea-meta">
          <span className={`word-count ${tooShort ? 'warn-text' : ''}`}>
            {wordCount} words {tooShort && '— JD seems incomplete. Results may be generic.'}
          </span>
        </div>
      </div>

      <div className="generate-row">
        <button
          className="btn-primary btn-generate"
          onClick={handleGenerate}
          disabled={!jdText.trim() || isGenerating}
        >
          {isGenerating ? 'Generating...' : 'Generate CV'}
        </button>
        <button className="btn-ghost btn-test" onClick={onTestMode} title="Load mock output to test the UI and DOCX download without using the API">
          ⚡ Test with sample data
        </button>
      </div>
    </div>
  );
}
