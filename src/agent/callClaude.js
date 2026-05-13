const getApiKey = () => {
  return localStorage.getItem('anthropic_api_key') || import.meta.env.VITE_ANTHROPIC_API_KEY || '';
};

export const callClaude = async (system, userMessage, parseJson = true) => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('No API key configured. Please add your Anthropic API key in the settings.');

  const response = await fetch('/api/anthropic/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system,
      messages: [{ role: 'user', content: userMessage }]
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${response.status}`);
  }

  const data = await response.json();
  const text = data.content?.find(b => b.type === 'text')?.text || '';

  if (!parseJson) return text.trim();

  try {
    return JSON.parse(text.replace(/```json\n?|```\n?/g, '').trim());
  } catch {
    // Try to extract JSON from the text
    const match = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (match) {
      try { return JSON.parse(match[1]); } catch {}
    }
    throw new Error(`Failed to parse Claude response as JSON. Raw response: ${text.slice(0, 200)}`);
  }
};
