const { scoreResumeWithGroq } = require('./groqAtsService');

module.exports = {
  scoreResumeWithGroq,
  scoreResumeWithGemini: scoreResumeWithGroq
};
