const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { scoreResumeWithGroq } = require('../services/groqAtsService');

// Middleware to protect routes
const auth = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// @route   POST /api/ats-score
// @desc    Score resume against JD using Groq API
// @access  Protected
router.post('/', auth, async (req, res) => {
  try {
    const { resumeText, jdText } = req.body;

    if (!resumeText || !jdText) {
      return res.status(400).json({ 
        msg: 'resumeText and jdText are required' 
      });
    }

    if (typeof resumeText !== 'string' || typeof jdText !== 'string') {
      return res.status(400).json({ 
        msg: 'resumeText and jdText must be strings' 
      });
    }

    if (resumeText.trim().length < 50 || jdText.trim().length < 50) {
      return res.status(400).json({ 
        msg: `Resume and JD text must be at least 50 characters. Got resume=${resumeText.trim().length}, jd=${jdText.trim().length}.`
      });
    }

    // Call Groq API
    const result = await scoreResumeWithGroq(resumeText, jdText);

    res.json(result);
  } catch (err) {
    console.error('ATS Scoring Error:', err.message);
    res.status(500).json({ 
      msg: 'ATS Scoring failed',
      error: err.message
    });
  }
});

module.exports = router;
