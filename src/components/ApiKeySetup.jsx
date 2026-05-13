import { useState } from 'react';

export default function ApiKeySetup({ onSave }) {
  const [key, setKey] = useState('');
  const [visible, setVisible] = useState(false);

  const handleSave = () => {
    if (!key.trim()) return;
    localStorage.setItem('anthropic_api_key', key.trim());
    onSave(key.trim());
  };

  return (
    <div className="setup-screen">
      <div className="setup-card">
        <div className="setup-logo">⚡</div>
        <h1>CV Agent</h1>
        <p className="setup-sub">Tailored CVs for every job description — powered by Claude.</p>

        <div className="setup-field">
          <label>Anthropic API Key</label>
          <div className="key-input-row">
            <input
              type={visible ? 'text' : 'password'}
              value={key}
              onChange={e => setKey(e.target.value)}
              placeholder="sk-ant-..."
              onKeyDown={e => e.key === 'Enter' && handleSave()}
            />
            <button className="btn-ghost" onClick={() => setVisible(v => !v)}>
              {visible ? 'Hide' : 'Show'}
            </button>
          </div>
          <p className="setup-hint">
            Your key is stored in localStorage and never sent anywhere except the Anthropic API.
            Get one at <a href="https://console.anthropic.com" target="_blank" rel="noreferrer">console.anthropic.com</a>
          </p>
        </div>

        <button className="btn-primary" onClick={handleSave} disabled={!key.trim()}>
          Start →
        </button>
      </div>
    </div>
  );
}
