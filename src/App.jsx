import { useState, useEffect } from 'react';
import ApiKeySetup from './components/ApiKeySetup.jsx';
import JDInput from './components/JDInput.jsx';
import ProgressBar from './components/ProgressBar.jsx';
import CVPreview from './components/CVPreview.jsx';
import { parseJD } from './agent/parseJD.js';
import { selectProjects } from './agent/selectProjects.js';
import { rewriteBullets } from './agent/rewriteBullets.js';
import { buildSummary } from './agent/buildSummary.js';
import { assembleCV } from './agent/assembleCV.js';
import { generateDocx } from './docx/generateDocx.js';
import { masterCV } from './data/masterCV.js';
import { projectBank } from './data/projectBank.js';
import { mockCV } from './data/mockCV.js';

const STEPS = ['parse', 'select', 'bullets', 'summary', 'assemble'];

export default function App() {
  const [hasApiKey, setHasApiKey] = useState(false);
  const [screen, setScreen] = useState('input'); // input | generating | review
  const [stepIndex, setStepIndex] = useState(0);
  const [stepError, setStepError] = useState(null);
  const [failedStepJD, setFailedStepJD] = useState(null);
  const [generatedCV, setGeneratedCV] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('anthropic_api_key');
    const envKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
    if (stored || envKey) setHasApiKey(true);
  }, []);

  const runGeneration = async (jdText) => {
    setScreen('generating');
    setStepIndex(0);
    setStepError(null);
    setFailedStepJD(jdText);

    try {
      // Step 1: Parse JD
      setStepIndex(0);
      const parsedJD = await parseJD(jdText);

      // Step 2: Select projects
      setStepIndex(1);
      const selectedProjects = await selectProjects(parsedJD, projectBank);

      if (selectedProjects.length < 2) {
        setStepError('Low match. Consider expanding your project bank.');
      }

      // Step 3: Rewrite bullets
      setStepIndex(2);
      const rewrittenBullets = await rewriteBullets(selectedProjects, parsedJD, projectBank);

      // Step 4: Build summary
      setStepIndex(3);
      const summary = await buildSummary(parsedJD, selectedProjects, projectBank, masterCV);

      // Step 5: Assemble CV
      setStepIndex(4);
      const cv = assembleCV(masterCV, parsedJD, selectedProjects, rewrittenBullets, summary, projectBank);

      setGeneratedCV(cv);
      setScreen('review');
    } catch (err) {
      setStepError(err.message || 'An unexpected error occurred.');
    }
  };

  const handleDownload = async () => {
    if (!generatedCV || isDownloading) return;
    setIsDownloading(true);
    try {
      await generateDocx(generatedCV);
    } catch (err) {
      alert(`Download failed: ${err.message}`);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleTestMode = () => {
    setGeneratedCV(mockCV);
    setScreen('review');
  };

  const handleRegenerate = () => {
    setScreen('input');
    setGeneratedCV(null);
    setStepError(null);
  };

  if (!hasApiKey) {
    return <ApiKeySetup onSave={() => setHasApiKey(true)} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <span className="header-icon">⚡</span>
            <span className="header-title">CV Agent</span>
          </div>
          <nav className="header-nav">
            <span className={`nav-step ${screen === 'input' ? 'active' : ''}`}>1. Input JD</span>
            <span className="nav-arrow">→</span>
            <span className={`nav-step ${screen === 'generating' ? 'active' : ''}`}>2. Generate</span>
            <span className="nav-arrow">→</span>
            <span className={`nav-step ${screen === 'review' ? 'active' : ''}`}>3. Review & Download</span>
          </nav>
          <button
            className="btn-ghost key-btn"
            onClick={() => { localStorage.removeItem('anthropic_api_key'); setHasApiKey(false); }}
            title="Reset API key"
          >
            API Key
          </button>
        </div>
      </header>

      <main className="app-main">
        {screen === 'input' && (
          <JDInput onGenerate={runGeneration} onTestMode={handleTestMode} isGenerating={false} />
        )}

        {screen === 'generating' && (
          <div className="generating-screen">
            <h2>Generating your CV...</h2>
            <ProgressBar
              currentStep={stepIndex}
              error={stepError}
              onRetry={stepError ? () => runGeneration(failedStepJD) : null}
            />
            {!stepError && (
              <p className="generating-hint">This usually takes 15–30 seconds.</p>
            )}
          </div>
        )}

        {screen === 'review' && generatedCV && (
          <CVPreview
            cv={generatedCV}
            onRegenerate={handleRegenerate}
            onDownload={handleDownload}
            isDownloading={isDownloading}
          />
        )}
      </main>
    </div>
  );
}
