require('dotenv').config();

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function testModels() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is missing in server/.env');
  }

  const modelsToTest = [
    'llama-3.1-8b-instant',
    'llama-3.3-70b-versatile',
    'openai/gpt-oss-20b'
  ];

  for (const modelName of modelsToTest) {
    try {
      console.log(`Testing ${modelName}...`);

      const response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: 'Hello' }],
          temperature: 0.2
        })
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.error?.message || response.statusText);
      }

      console.log(`${modelName} works.`);
      console.log(`Response: ${payload.choices?.[0]?.message?.content?.substring(0, 80) || ''}...\n`);
      return;
    } catch (error) {
      console.log(`${modelName} failed: ${error.message.split('\n')[0]}\n`);
    }
  }

  console.log('No models worked. Check GROQ_API_KEY permissions or set GROQ_MODEL manually.');
}

testModels().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
