# NexusAI Backend API

## Overview
This is the backend API for NexusAI that provides intelligent consensus responses for any question. It simulates calling multiple AI models (Gemini and Llama) and provides a judge verdict.

## Features
- **Dynamic Question Handling**: Works with ANY question, not just hardcoded ones
- **Factual Knowledge Base**: Provides real answers for common questions
- **Intelligent Fallbacks**: Generates contextual responses for unknown questions
- **Conflict Detection**: Identifies disagreements between AI models
- **Judge Verdicts**: Provides reasoning for which model gives better answers
- **Debate Mode**: Generates conversation transcripts between models

## API Endpoints

### POST /api/consensus
Main endpoint for getting AI consensus on any question.

**Request Body:**
```json
{
  "question": "Who is Rohit Sharma?",
  "debateMode": false
}
```

**Response:**
```json
{
  "gemini": {
    "answer": "Rohit Sharma is an Indian international cricketer...",
    "confidence": 94,
    "sentences": [...]
  },
  "llama": {
    "answer": "Rohit Sharma is an Indian cricketer who serves...",
    "confidence": 92,
    "sentences": [...]
  },
  "judge": {
    "verdict": "Both models reached consensus on this question",
    "confidence": 93,
    "reasoning": "The AI models provided consistent responses...",
    "winner": "consensus",
    "conflictPoints": []
  },
  "hasConflict": false,
  "conflicts": [],
  "executionTime": 2.1,
  "debate": null
}
```

### GET /api/workflows
Get list of available workflows with optional filtering and search.

**Query Parameters:**
- `filter` (optional): `popular`, `recent`, `my-workflows`
- `search` (optional): Search term for workflow names, descriptions, or tags

**Response:**
```json
[
  {
    "_id": "1",
    "name": "Blog Post Generator",
    "description": "Research → Write → SEO → Proofread",
    "agents": [...],
    "icon": "✍️",
    "rating": 4.8,
    "runCount": 342,
    "category": "content",
    "tags": ["writing", "seo", "content", "blog"],
    "estimatedTime": "5-8 minutes",
    "difficulty": "Easy"
  }
]
```

### GET /api/workflows/:id
Get details of a specific workflow.

**Response:**
```json
{
  "_id": "1",
  "name": "Blog Post Generator",
  "description": "Research → Write → SEO → Proofread",
  "agents": [
    {
      "name": "Researcher",
      "prompt": "Find comprehensive information about the topic",
      "icon": "🔍"
    }
  ],
  "icon": "✍️",
  "rating": 4.8,
  "runCount": 342
}
```

### POST /api/workflow/run
Execute a workflow with given input.

**Request Body:**
```json
{
  "workflowId": "1",
  "input": "How to build a successful SaaS startup"
}
```

**Response:**
```json
{
  "executionId": "1765374826550",
  "workflowId": "1",
  "workflowName": "Blog Post Generator",
  "input": "How to build a successful SaaS startup",
  "status": "completed",
  "startTime": "2025-12-10T13:53:46.550Z",
  "endTime": "2025-12-10T13:53:51.750Z",
  "totalDuration": "5.2s",
  "steps": [
    {
      "stepId": 1,
      "agent": "Researcher",
      "status": "completed",
      "output": "Research completed for 'How to build a successful SaaS startup'...",
      "duration": "13s"
    }
  ],
  "finalOutput": "Workflow completed successfully!",
  "metadata": {
    "tokensUsed": 5332,
    "costEstimate": "$0.92",
    "qualityScore": 91
  }
}
```

### GET /api/analytics/metrics
Get real-time system analytics and performance metrics.

**Response:**
```json
{
  "totalQueries": 1248,
  "conflictsDetected": 342,
  "consensusReached": 906,
  "totalWorkflowRuns": 157,
  "accuracy": 96,
  "accuracyTrend": "+3%",
  "costSaved": 13.05,
  "costTrend": "+$3.20",
  "conflictRate": 27,
  "consensusRate": 73,
  "accuracyHistory": [
    { "date": "2025-12-01", "accuracy": 89 },
    { "date": "2025-12-10", "accuracy": 96 }
  ],
  "modelStats": {
    "gemini": {
      "accuracy": 87,
      "totalQueries": 623,
      "bestCategories": ["Science", "Technology"],
      "avgConfidence": 89
    },
    "llama": {
      "accuracy": 91,
      "totalQueries": 624,
      "bestCategories": ["History", "Literature"],
      "avgConfidence": 92
    },
    "judge": {
      "accuracy": 94,
      "totalDecisions": 342,
      "consensusRate": 73,
      "avgConfidence": 91
    }
  },
  "recentActivity": [
    {
      "id": 1765375768110,
      "type": "workflow",
      "workflow": "Code Review Suite",
      "input": "Review my JavaScript code",
      "result": "Completed successfully",
      "timestamp": "2025-12-10T14:09:28.110Z",
      "duration": "5.2s"
    }
  ],
  "systemHealth": {
    "apiLatency": "1.2s",
    "uptime": "99.8%",
    "errorRate": "0.2%",
    "throughput": "45 req/min"
  }
}
```

### GET /api/analytics/performance
Get detailed performance analytics with time-based data.

**Query Parameters:**
- `timeRange` (optional): `7d`, `30d`, `90d` (default: `7d`)

**Response:**
```json
{
  "queryVolume": [
    { "date": "2025-12-04", "queries": 89 },
    { "date": "2025-12-10", "queries": 189 }
  ],
  "conflictTrends": [
    { "date": "2025-12-04", "conflicts": 23 },
    { "date": "2025-12-10", "conflicts": 45 }
  ],
  "modelComparison": {
    "gemini": { "wins": 156, "accuracy": 87, "avgTime": 1.2 },
    "llama": { "wins": 186, "accuracy": 91, "avgTime": 1.4 },
    "consensus": { "count": 905, "accuracy": 96, "avgTime": 0.3 }
  }
}
```

### GET /api/health
Health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "message": "NexusAI Backend is running!"
}
```

## Knowledge Base
The backend includes factual answers for:
- **Cricket players**: Rohit Sharma, Virat Kohli, Smriti Mandhana
- **World capitals**: India, France, Japan, Australia
- **Company leaders**: Microsoft, Apple, Google
- **World leaders**: US President, Indian PM
- **Tech personalities**: Elon Musk
- **Science facts**: Photosynthesis, Sun, Water boiling point
- **Geography**: Largest countries
- **Health**: Coffee benefits/risks
- **Technology**: Blockchain
- **Basic math**: 2+2

## Dynamic Response Generation
For unknown questions, the system:
1. Analyzes question patterns (Who is, What is, Where is, etc.)
2. Generates contextually appropriate responses
3. Attempts to actually address the question content
4. Avoids generic analysis templates

## Installation & Usage

```bash
# Install dependencies
npm install

# Start the server
npm start

# Server runs on http://localhost:5000
```

## Testing
```bash
# Test with factual question
curl -X POST http://localhost:5000/api/consensus \
  -H "Content-Type: application/json" \
  -d '{"question":"Who is Rohit Sharma?","debateMode":false}'

# Test with unknown question
curl -X POST http://localhost:5000/api/consensus \
  -H "Content-Type: application/json" \
  -d '{"question":"Who is John Smith?","debateMode":false}'
```

## Integration
The frontend React app should have `"proxy": "http://localhost:5000"` in package.json to automatically proxy API calls to this backend.