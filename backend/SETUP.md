# 🚀 NexusAI Real AI Integration Setup

## 🔑 API Keys Required

### 1. Gemini API Key (FREE)
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy your API key

### 2. Groq API Key (FREE)
1. Go to [Groq Console](https://console.groq.com/keys)
2. Sign up/Login
3. Click "Create API Key"
4. Copy your API key

## ⚙️ Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install @google/generative-ai groq-sdk dotenv
```

### 2. Configure Environment Variables
Edit `backend/.env` file:
```env
# AI API Keys
GEMINI_API_KEY=your_actual_gemini_api_key_here
GROQ_API_KEY=your_actual_groq_api_key_here

# Server Configuration
PORT=5000
NODE_ENV=development
```

### 3. Start the Backend
```bash
cd backend
npm start
```

### 4. Test the Integration
```bash
# Test with curl
curl -X POST http://localhost:5000/api/consensus \
  -H "Content-Type: application/json" \
  -d '{"question":"What is the capital of Turkey?","debateMode":false}'
```

## 🎯 What This Enables

### ✅ Real AI Responses
- **Gemini Pro**: Google's latest AI model
- **Llama 3 70B**: Meta's powerful open-source model
- **Dynamic responses** for ANY question

### ✅ Intelligent Conflict Detection
- **Numerical discrepancies** (different numbers/dates)
- **Factual contradictions** (opposite statements)
- **Confidence differences** (high vs low certainty)

### ✅ AI Judge Evaluation
- **Real AI judge** using Gemini Pro
- **Detailed reasoning** for decisions
- **Conflict resolution** with explanations

### ✅ Cost Optimization
- **Smart judge skipping** when models agree
- **Parallel API calls** for speed
- **Fallback handling** if APIs fail

## 🔧 How It Works

```javascript
1. User asks question → Frontend calls /api/consensus
2. Backend calls Gemini + Llama APIs in parallel
3. Conflict detector analyzes responses
4. If conflicts exist → AI judge evaluates
5. If no conflicts → Skip judge (save cost)
6. Return structured response to frontend
```

## 🎉 Expected Results

### Before (Fake):
```
Question: "Who invented the telephone?"
Gemini: "Generic template response..."
Llama: "Another generic template..."
```

### After (Real AI):
```
Question: "Who invented the telephone?"
Gemini: "Alexander Graham Bell is credited with inventing the telephone in 1876. He received the first patent for the telephone on March 10, 1876..."
Llama: "Alexander Graham Bell invented the telephone, though there was controversy with Elisha Gray who filed a similar patent on the same day..."
Judge: "Both responses are accurate. Bell is correctly identified as the inventor, with Llama providing additional historical context about the patent dispute."
```

## 🚨 Troubleshooting

### API Key Issues
- Make sure `.env` file is in `backend/` directory
- Check API keys are valid and active
- Verify no extra spaces in `.env` file

### Rate Limits
- Gemini: 60 requests/minute (free tier)
- Groq: 30 requests/minute (free tier)
- System handles rate limits gracefully

### Fallback Mode
- If APIs fail, system falls back to informative error messages
- Frontend continues to work normally
- Check console logs for detailed error information

## 💡 Pro Tips

1. **Test with Hall of Fame questions** - Use the famous AI mistakes to see real conflict detection
2. **Try debate mode** - Enable debate to see AI models argue
3. **Monitor console logs** - Backend shows detailed processing steps
4. **Check analytics** - Real-time metrics update with each query

Your NexusAI system is now powered by **real AI models**! 🎉