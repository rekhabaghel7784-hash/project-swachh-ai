export default function handler(req, res) {
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);
  res.status(200).json({
    status: 'ok',
    service: 'PROJECT SWACHH AI',
    city: 'Jabalpur, Madhya Pradesh',
    serverAiAvailable: hasGeminiKey,
    clientAiEngine: 'TensorFlow.js MobileNet v2'
  });
}
