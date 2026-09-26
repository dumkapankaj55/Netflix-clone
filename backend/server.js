require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./src/db');
const Subscriber = require('./src/models/Subscriber');
const Recommendation = require('./src/models/Recommendation');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const recommendationsSeed = [
  'Stranger Things',
  'The Crown',
  'Black Mirror',
  'Wednesday',
  'The Witcher',
  'Money Heist',
  'Outer Banks',
  'Dark',
  'Dune',
  'Avatar: The Way of Water',
  'The Batman',
  'Interstellar',
  'Extraction',
  "The Queen's Gambit",
  'Bridgerton'
];

function buildRecommendationList(email) {
  const safeEmail = (email || 'netflixuser').trim().toLowerCase();
  const seed = [...safeEmail].reduce((total, char) => total + char.charCodeAt(0), 0);
  const result = [];

  for (let i = 0; i < 4; i += 1) {
    const index = (seed + i * 3) % recommendationsSeed.length;
    result.push(recommendationsSeed[index]);
  }

  return [...new Set(result)];
}

function sanitizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Netflix clone backend is running.' });
});

app.post('/api/auth/signup', async (req, res) => {
  const { fullName = '', email, password, source = 'signup' } = req.body || {};
  const normalizedEmail = sanitizeEmail(email);

  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: 'A valid email address is required.' });
  }

  if (!password || String(password).trim().length < 4) {
    return res.status(400).json({ message: 'Password must be at least 4 characters long.' });
  }

  try {
    const existingUser = await Subscriber.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'This email is already registered. Please log in.' });
    }

    const user = await Subscriber.create({
      fullName: String(fullName || '').trim(),
      email: normalizedEmail,
      password: String(password),
      source
    });

    const recommendationTitles = buildRecommendationList(user.email);
    await Recommendation.findOneAndUpdate(
      { email: user.email },
      { email: user.email, titles: recommendationTitles, genres: ['Drama', 'Action', 'Sci-Fi'] },
      { upsert: true, new: true }
    );

    return res.status(201).json({
      message: 'Account created successfully.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        source: user.source
      },
      recommendations: recommendationTitles
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ message: 'Unable to create account right now.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = sanitizeEmail(email);

  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: 'A valid email address is required.' });
  }

  if (!password || String(password).trim().length < 4) {
    return res.status(400).json({ message: 'Password must be at least 4 characters long.' });
  }

  try {
    const user = await Subscriber.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: 'No account found for this email. Please sign up first.' });
    }

    if (String(user.password) !== String(password)) {
      return res.status(401).json({ message: 'Incorrect password.' });
    }

    const existingRecommendations = await Recommendation.findOne({ email: normalizedEmail });
    const recommendationTitles = existingRecommendations ? existingRecommendations.titles : buildRecommendationList(normalizedEmail);

    return res.status(200).json({
      message: 'Login successful.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        source: user.source
      },
      recommendations: recommendationTitles
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Unable to log in right now.' });
  }
});

app.post('/api/subscribe', async (req, res) => {
  const { email, source = 'frontend', password = '' } = req.body || {};
  const normalizedEmail = sanitizeEmail(email);

  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: 'A valid email address is required.' });
  }

  try {
    const existing = await Subscriber.findOne({ email: normalizedEmail });

    if (existing) {
      const existingRecommendations = await Recommendation.findOne({ email: existing.email });
      return res.status(200).json({
        message: 'You are already subscribed.',
        subscriber: existing,
        recommendations: existingRecommendations ? existingRecommendations.titles : buildRecommendationList(existing.email)
      });
    }

    const subscriber = await Subscriber.create({
      email: normalizedEmail,
      password: String(password || ''),
      source
    });

    const recommendationTitles = buildRecommendationList(subscriber.email);
    await Recommendation.findOneAndUpdate(
      { email: subscriber.email },
      { email: subscriber.email, titles: recommendationTitles, genres: ['Drama', 'Action', 'Sci-Fi'] },
      { upsert: true, new: true }
    );

    return res.status(201).json({
      message: 'Subscribed successfully.',
      subscriber,
      recommendations: recommendationTitles
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    return res.status(500).json({ message: 'Unable to save your email right now.' });
  }
});

app.get('/api/recommendations', async (req, res) => {
  const email = sanitizeEmail(req.query.email);

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'A valid email address is required.' });
  }

  try {
    const recommended = await Recommendation.findOne({ email });
    const titles = recommended ? recommended.titles : buildRecommendationList(email);

    if (!recommended) {
      await Recommendation.findOneAndUpdate(
        { email },
        { email, titles, genres: ['Drama', 'Action', 'Sci-Fi'] },
        { upsert: true, new: true }
      );
    }

    return res.status(200).json({ email, recommendations: titles });
  } catch (error) {
    console.error('Recommendation error:', error);
    return res.status(500).json({ message: 'Unable to fetch recommendations right now.' });
  }
});

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Database connection failed:', error);
      process.exit(1);
    });
}

module.exports = app;
