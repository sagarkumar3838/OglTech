import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.VITE_GOOGLE_AI_API_KEY;

async function testGeminiSimple() {
  try {
    console.log('Testing Gemini API key validity...');
    console.log('API Key (first 10 chars):', API_KEY?.substring(0, 10) + '...');
    
    // Try a simple fetch to the API
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API key is valid!');
      console.log('Available models:');
      data.models?.forEach(model => {
        console.log(`  - ${model.name}`);
      });
    } else {
      console.log('❌ API key invalid or API error');
      console.log('Status:', response.status, response.statusText);
      const errorText = await response.text();
      console.log('Error:', errorText);
    }
  } catch (error) {
    console.error('❌ Network error:', error.message);
  }
}

testGeminiSimple();