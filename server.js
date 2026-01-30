// server.js
import express from 'express';
import fetch from 'node-fetch';
import path from 'path';
import dotenv from 'dotenv';



dotenv.config();
console.log("Loaded API Key:", process.env.API_KEY);
const app = express();
const __dirname = path.resolve();
const PORT = process.env.PORT || 3000;
const OPENWEATHER_KEY = process.env.OPENWEATHER_API_KEY;

if (!OPENWEATHER_KEY) {
  console.warn('⚠️  OPENWEATHER_API_KEY is not set. Add it in .env file');
}

app.use(express.static(path.join(__dirname, 'public')));

// API route for weather
app.get('/api/weather', async (req, res) => {
  try {
    const { q, lat, lon, units = 'metric' } = req.query;
    let url;
    if (q) {
      url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(q)}&units=${units}&appid=${OPENWEATHER_KEY}`;
    } else if (lat && lon) {
      url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${OPENWEATHER_KEY}`;
    } else {
      return res.status(400).json({ error: 'Provide q (city) or lat & lon' });
    }

    const resp = await fetch(url);
    if (!resp.ok) {
      const text = await resp.text();
      return res.status(resp.status).json({ error: text });
    }
    const data = await resp.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// fallback to frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)


);
