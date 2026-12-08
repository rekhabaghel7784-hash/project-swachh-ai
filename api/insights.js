export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server. Using rule-based analytics instead.'
    });
  }

  try {
    const summary = req.body || {};
    const prompt = [
      'You are an urban sanitation operations analyst for Jabalpur, Madhya Pradesh (focusing on Badanpur, Shakti Nagar, residential colonies, and local markets).',
      'Given the operational snapshot below, produce 3 concise actionable insights as JSON array [{"title": string, "detail": string}]. Do not invent metrics not in the snapshot.',
      JSON.stringify(summary)
    ].join('\n');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      }
    );

    if (!response.ok) {
      return res.status(502).json({ error: 'Upstream AI service returned an error.' });
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    const insights = JSON.parse(rawText);

    return res.status(200).json({
      source: 'Gemini Server-Side AI',
      insights: Array.isArray(insights) ? insights : []
    });
  } catch (err) {
    return res.status(500).json({ error: `AI insight generation failed: ${err.message}` });
  }
}
