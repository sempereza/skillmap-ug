// SkillMap UG - serves the site and saves enquiries
// Run: npm install express  &&  node server.js
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8080;
const FILE = path.join(__dirname, 'enquiries.jsonl');

app.use(express.json({ limit: '10kb' }));
app.use(express.static(__dirname)); // index.html, enquire.html, etc.

// Basic limit: 5 enquiries per IP per hour
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 3600000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

app.post('/api/enquire', (req, res) => {
  if (tooMany(req.ip)) {
    return res.status(429).json({ error: 'Too many enquiries. Please try again later.' });
  }

  const { name = '', email = '', phone = '', location = '', topic = '', message = '' } = req.body || {};

  const errors = {};
  if (!name.trim()) errors.name = 'Enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email.';
  if (message.trim().length < 10) errors.message = 'Message is too short.';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const entry = {
    receivedAt: new Date().toISOString(),
    name: name.trim().slice(0, 100),
    email: email.trim().slice(0, 150),
    phone: phone.trim().slice(0, 30),
    location: location.slice(0, 50),
    topic: topic.slice(0, 50),
    message: message.trim().slice(0, 2000)
  };

  fs.appendFile(FILE, JSON.stringify(entry) + '\n', (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Could not save your enquiry. Please try again.' });
    }
    res.json({ ok: true });
  });
});

app.listen(PORT, () => console.log(`SkillMap UG running at http://localhost:${PORT}`));