// Test script for FREE AI providers setup
// Run with: node test-free-ai-setup.js

import dotenv from 'dotenv';
dotenv.config();

// Test Groq
async function testGroq() {
  const apiKey = process.env.VITE_GROQ_API_KEY;
  
  if (!apiKey) {
    console.log('❌ VITE_GROQ_API_KEY not found in .env');
    return false;
  }

  try {
    console.log('🧪 Testing Groq API...');
    
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama3-8b-8192',
        messages: [{
          role: 'user',
          content: 'Evaluate this code: console.log("Hello World");'
        }],
        temperature: 0.3,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Groq working! Response:', data.choices[0].message.content.substring(0, 100) + '...');
    return true;
  } catch (error) {
    console.log('❌ Groq failed:', error.message);
    return false;
  }
}

// Test Google Gemini
async function testGemini() {
  const apiKey = process.env.VITE_GOOGLE_AI_API_KEY;
  
  if (!apiKey) {
    console.log('❌ VITE_GOOGLE_AI_API_KEY not found in .env');
    return false;
  }

  try {
    console.log('🧪 Testing Google Gemini API...');
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: 'Evaluate this code: console.log("Hello World");'
          }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;
    console.log('✅ Gemini working! Response:', text.substring(0, 100) + '...');
    return true;
  } catch (error) {
    console.log('❌ Gemini failed:', error.message);
    return false;
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Testing FREE AI Providers Setup\n');
  
  const groqWorking = await testGroq();
  console.log('');
  const geminiWorking = await testGemini();
  
  console.log('\n📊 Results:');
  console.log(`Groq (Primary): ${groqWorking ? '✅ Working' : '❌ Failed'}`);
  console.log(`Gemini (Secondary): ${geminiWorking ? '✅ Working' : '❌ Failed'}`);
  
  if (groqWorking && geminiWorking) {
    console.log('\n🎉 SUCCESS! Both FREE AI providers are working perfectly!');
    console.log('📈 You now have 15,900+ free evaluations per day!');
  } else if (groqWorking || geminiWorking) {
    console.log('\n⚠️ PARTIAL SUCCESS! At least one provider is working.');
  } else {
    console.log('\n❌ SETUP INCOMPLETE! Please check your API keys.');
  }
}

runTests().catch(console.error);