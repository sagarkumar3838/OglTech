# 🚀 Ollama Remote Setup - No Local Installation Required

## Quick Setup Options

### Option 1: Replicate (Recommended)
1. Go to: https://replicate.com/account/api-tokens
2. Sign up and get your API token
3. Add to your `.env` file:
```bash
VITE_OLLAMA_BASE_URL=https://api.replicate.com/v1
VITE_OLLAMA_API_KEY=r8_your_token_here
VITE_OLLAMA_MODEL=meta/codellama-7b-instruct
```

### Option 2: Together AI
1. Go to: https://api.together.xyz/settings/api-keys
2. Sign up and create an API key
3. Add to your `.env` file:
```bash
VITE_OLLAMA_BASE_URL=https://api.together.xyz/v1
VITE_OLLAMA_API_KEY=your_together_api_key_here
VITE_OLLAMA_MODEL=codellama/CodeLlama-7b-Instruct-hf
```

### Option 3: Anyscale
1. Go to: https://console.anyscale.com/credentials
2. Create an API key
3. Add to your `.env` file:
```bash
VITE_OLLAMA_BASE_URL=https://api.endpoints.anyscale.com/v1
VITE_OLLAMA_API_KEY=your_anyscale_api_key_here
VITE_OLLAMA_MODEL=codellama/CodeLlama-7b-Instruct-hf
```

## Benefits of Remote Setup

✅ **No Installation Required** - Just add API key  
✅ **Always Available** - No local server management  
✅ **Scalable** - Handle multiple requests  
✅ **Updated Models** - Access to latest versions  
✅ **Cross-Platform** - Works on any device  

## Testing Your Setup

After adding the configuration, test it works:

```javascript
// Test in browser console
const testOllama = async () => {
  const response = await fetch('/api/test-ollama', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'console.log("Hello World");' })
  });
  console.log(await response.json());
};

testOllama();
```

## Pricing Comparison

| Provider | Free Tier | Paid Plans |
|----------|-----------|------------|
| **Replicate** | $0.10 credit | Pay per use |
| **Together AI** | $25 credit | $0.20/1M tokens |
| **Anyscale** | $10 credit | $0.15/1M tokens |
| **Local Ollama** | Unlimited | Hardware costs |

## Troubleshooting

**API Key Issues:**
- Make sure your API key is valid and has credits
- Check the correct format for each provider
- Verify the base URL matches the provider

**Model Not Found:**
- Use the exact model name from provider docs
- Some providers have different model naming

**Rate Limits:**
- Each provider has different rate limits
- Consider upgrading to paid plans for higher limits

You're now ready to use Ollama without local installation! 🎉