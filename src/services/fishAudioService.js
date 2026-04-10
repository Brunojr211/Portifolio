const axios = require('axios');
const { fishAudioApiKey } = require('../config/env');

const REFERENCE_ID = '7f4c1ad4a504494086e4e502598ca179';

async function generateAudioFromText(text) {
  if (!fishAudioApiKey) {
    return null;
  }

  const payload = {
    text,
    reference_id: REFERENCE_ID,
    format: 'mp3',
  };

  const { data } = await axios.post('https://api.fish.audio/v1/tts', payload, {
    headers: {
      Authorization: `Bearer ${fishAudioApiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: 40000,
  });

  return data?.audio_url || null;
}

module.exports = { generateAudioFromText, REFERENCE_ID };
