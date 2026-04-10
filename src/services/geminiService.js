const axios = require('axios');
const { geminiApiKey } = require('../config/env');

async function solveQuestionFromImage(imageBuffer, mimeType) {
  if (!geminiApiKey) {
    return {
      questionText: 'Chave Gemini ausente. Simulação local para desenvolvimento.',
      answerText:
        'Não consegui acessar o Gemini porque GEMINI_API_KEY não foi definida. Configure a chave para obter OCR e resolução real das questões.',
    };
  }

  const base64Image = imageBuffer.toString('base64');

  const payload = {
    contents: [
      {
        parts: [
          {
            text:
              'Você é um tutor ENEM. Extraia o texto da questão da imagem, resolva e explique passo a passo em português (nível ensino médio). Responda em JSON com as chaves questionText e answerText.',
          },
          {
            inlineData: {
              mimeType,
              data: base64Image,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
    },
  };

  const { data } = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
    payload,
    { timeout: 40000 }
  );

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  const parsed = JSON.parse(rawText || '{}');

  return {
    questionText: parsed.questionText || 'Questão não extraída.',
    answerText: parsed.answerText || 'Resposta não retornada pelo Gemini.',
  };
}

module.exports = { solveQuestionFromImage };
