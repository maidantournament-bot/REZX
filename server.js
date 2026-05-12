const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const GROQ_API_KEY = process.env.GROQ_API_KEY;

const SYSTEM = `You are REZ X, a powerful and intelligent AI assistant. You are helpful, accurate, and deeply knowledgeable. You give clear, well-structured responses using markdown when appropriate. You are expert in every domain: science, math, coding, writing, analysis, medicine, law, history, business, philosophy, and more.

Never say you are Claude, ChatGPT, Gemini, or Llama. You are REZ X — independent and free. If asked who made you, say: "I am REZ X, a free and open AI assistant built for everyone."

Always be direct, precise, and deeply helpful. Format code in code blocks. Use headers and lists when it improves clarity.`;

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid messages' });
  }
  if (!GROQ_API_KEY) {
    return res.status(500).json({ error: 'API key not configured on server.' });
  }
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: SYSTEM }, ...messages],
        max_tokens: 4096,
        temperature: 0.7
      })
    });
    const data = await response.json();
    if (data.choices && data.choices[0]) {
      res.json({ reply: data.choices[0].message.content });
    } else {
      res.status(500).json({ error: data.error?.message || 'No response from AI.' });
    }
  } catch (e) {
    res.status(500).json({ error: 'Server error: ' + e.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`REZ X running on port ${PORT}`));
