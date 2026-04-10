const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { solveQuestionFromImage } = require('../services/geminiService');
const { generateAudioFromText } = require('../services/fishAudioService');
const { getCachedAnswer, setCachedAnswer } = require('../models/cacheModel');
const { saveHistory } = require('../models/historyModel');
const { decrementCredits, findUserById } = require('../models/userModel');
const { buildQuestionHash } = require('../utils/hash');

const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

async function uploadQuestionController(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Imagem é obrigatória' });
    }

    const wasDecremented = decrementCredits(req.user.id);
    if (!wasDecremented) {
      return res.status(402).json({ error: 'Créditos insuficientes para enviar nova questão' });
    }

    const extension = path.extname(req.file.originalname) || '.jpg';
    const savedFileName = `${uuidv4()}${extension}`;
    const savedPath = path.join(uploadsDir, savedFileName);
    fs.writeFileSync(savedPath, req.file.buffer);

    const questionHash = buildQuestionHash(req.file.buffer);
    const cached = getCachedAnswer(questionHash);

    let answerText;
    let questionText;
    let audioUrl;
    let fromCache = false;

    if (cached) {
      ({ answer_text: answerText, question_text: questionText, audio_url: audioUrl } = cached);
      fromCache = true;
    } else {
      const solved = await solveQuestionFromImage(req.file.buffer, req.file.mimetype);
      questionText = solved.questionText;
      answerText = solved.answerText;
      audioUrl = await generateAudioFromText(answerText);
      setCachedAnswer({ questionHash, questionText, answerText, audioUrl });
    }

    const relativeImagePath = `/uploads/${savedFileName}`;

    saveHistory({
      userId: req.user.id,
      questionHash,
      imagePath: relativeImagePath,
      questionText,
      answerText,
      audioUrl,
      fromCache,
    });

    const user = findUserById(req.user.id);

    return res.status(200).json({
      questionText,
      answerText,
      audioUrl,
      imageUrl: relativeImagePath,
      fromCache,
      creditsLeft: user.credits,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { uploadQuestionController };
