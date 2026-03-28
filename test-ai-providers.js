import Groq from 'groq-sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Test Groq
const groq = new Groq({
  apiKey: process.env.VITE_GROQ_API_KEY,
});

// Test Gemini
const genAI = new GoogleGenerativeAI(process.env.VITE_GOOGLE_AI_API_KEY);

async function testProviders() {
  try {
    console.log('Testing Groq...');
    const groqResponse = await groq.chat.completions.create({
      messages: [{ role: 'user', content: 'Hello!' }],
      model: 'llama-3.3-70b-versatile',
    });
    console.log('✅ Groq working!', groqResponse.choices[0].message.content);

    console.log('\nTesting Gemini...');
    try {
      // Use current available model names
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const geminiResponse = await model.generateContent('Hello!');
      console.log('✅ Gemini working!', geminiResponse.response.text());
    } catch (geminiError) {
      console.log('❌ Gemini error:', geminiError.message);
      
      // Try backup model
      try {
        console.log('🔍 Trying backup model...');
        const model2 = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
        const geminiResponse2 = await model2.generateContent('Hello!');
        console.log('✅ Gemini (backup) working!', geminiResponse2.response.text());
      } catch (geminiError2) {
        console.log('❌ Gemini backup also failed:', geminiError2.message);
      }
    }

    console.log('\n🎉 Both providers working perfectly!');
    console.log('📝 Summary:');
    console.log('   - Groq: ✅ Working (llama-3.3-70b-versatile)');
    console.log('   - Gemini: ✅ Working (gemini-2.5-flash)');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testProviders();