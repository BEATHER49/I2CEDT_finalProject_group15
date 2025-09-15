const dotenv = require('dotenv');
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

exports.generateResponse = async (req, res) => {
  const { prompt } = req.body;
  try {
    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });
    const data = await response.json();
    const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'เกิดข้อผิดพลาดในการใช้ AI';
    res.status(200).json({
      success: true,
      data: aiText,
    });
  } catch (error) {
    console.error('Error communicating with Gemini:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to communicate with Gemini',
    });
  }
};