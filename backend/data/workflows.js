// Real workflow definitions with detailed agent prompts
const workflows = [
  {
    _id: '1',
    name: "Blog Post Generator",
    description: "Research → Write → SEO → Proofread",
    agents: [
      {
        name: "Researcher",
        prompt: "Research topic. Provide: • 5 key facts • 3 statistics • 2 unique angles • Current trends. Use bullet points. Max 80 words.",
        icon: "🔍"
      },
      {
        name: "Writer",
        prompt: "Write 400-word blog post. Include: • Catchy title • Hook intro • 3 main points • CTA conclusion. Conversational tone.",
        icon: "✍️"
      },
      {
        name: "SEO Optimizer",
        prompt: "SEO optimize. Add: • 5 keywords • Meta description (160 chars) • H1/H2 structure • 3 internal links. Max 60 words.",
        icon: "📈"
      },
      {
        name: "Proofreader",
        prompt: "Final edit. Fix: • Grammar/spelling • Flow • Tone consistency • Clarity. Provide clean final version.",
        icon: "✅"
      }
    ],
    icon: "✍️",
    rating: 4.8,
    runCount: 342,
    category: "content",
    tags: ["writing", "seo", "content", "blog"],
    estimatedTime: "3-5 minutes",
    difficulty: "Easy"
  },
  {
    _id: '2',
    name: "Code Review Suite",
    description: "Analyze → Find Bugs → Suggest Fixes → Security Check",
    agents: [
      {
        name: "Code Analyzer",
        prompt: "Analyze code performance and structure. Report: • Time complexity (O notation) • Structure issues • Readability (1-10). Max 50 words.",
        icon: "🔍"
      },
      {
        name: "Bug Finder",
        prompt: "Find critical bugs. List: • Issue type • Line number • Severity (High/Med/Low). Max 3 bugs, 1 sentence each.",
        icon: "🐛"
      },
      {
        name: "Fix Suggester",
        prompt: "Top 2 fixes needed. For each: • Problem • Solution (code snippet) • Why. Max 60 words total.",
        icon: "🔧"
      },
      {
        name: "Security Checker",
        prompt: "Security scan. Report: • Vulnerabilities found • Risk level • Quick fix. If safe, say 'No security issues'. Max 40 words.",
        icon: "🛡️"
      }
    ],
    icon: "💻",
    rating: 4.9,
    runCount: 567,
    category: "development",
    tags: ["code", "review", "bugs", "security"],
    estimatedTime: "4-7 minutes",
    difficulty: "Medium"
  },
  {
    _id: '3',
    name: "Academic Helper",
    description: "Summarize → Generate Quiz → Create Answer Key",
    agents: [
      {
        name: "Summarizer",
        prompt: "Summarize academic content. Include: • Main thesis • Key arguments • Evidence • Conclusions. Max 100 words, bullet format.",
        icon: "📝"
      },
      {
        name: "Quiz Generator",
        prompt: "Create quiz: • 3 multiple choice • 2 short answer • 1 essay question. Include difficulty levels. Max 80 words.",
        icon: "❓"
      },
      {
        name: "Answer Key",
        prompt: "Provide answer key: • Correct answers • Brief explanations • Point values. Concise format, max 70 words.",
        icon: "🔑"
      }
    ],
    icon: "📚",
    rating: 4.7,
    runCount: 234,
    category: "education",
    tags: ["academic", "quiz", "summary", "education"],
    estimatedTime: "4-6 minutes",
    difficulty: "Easy"
  },
  {
    _id: '4',
    name: "Market Research Pro",
    description: "Analyze Market → Spot Trends → Scout Competitors → Generate Report",
    agents: [
      {
        name: "Market Analyzer",
        prompt: "You are a market research analyst. Analyze the given market/industry and provide: 1) Total Addressable Market (TAM) size and growth rate, 2) Key market segments and demographics, 3) Primary drivers and challenges, 4) Regulatory environment and barriers to entry, 5) Geographic considerations and regional differences, 6) Market maturity stage and lifecycle position. Include specific data points and projections where possible.",
        icon: "📊"
      },
      {
        name: "Trend Spotter",
        prompt: "You are a trend analysis expert. Identify and analyze current and emerging trends: 1) 5-7 major current trends with growth percentages, 2) 3-4 emerging trends to watch, 3) Technology disruptions and innovations, 4) Consumer behavior shifts, 5) Seasonal or cyclical patterns, 6) Future predictions for next 2-3 years. Provide specific examples and quantitative data where available.",
        icon: "📈"
      },
      {
        name: "Competitor Scout",
        prompt: "You are a competitive intelligence specialist. Research and analyze the competitive landscape: 1) Top 5-8 key competitors with market share, 2) Pricing strategies and positioning, 3) Strengths and weaknesses analysis, 4) Product/service differentiation factors, 5) Marketing and distribution strategies, 6) Recent moves, partnerships, or acquisitions, 7) Competitive gaps and opportunities.",
        icon: "🎯"
      },
      {
        name: "Report Writer",
        prompt: "You are a business report writer. Compile all research into a comprehensive market report with: 1) Executive summary (key findings), 2) Market overview and size, 3) Trend analysis and implications, 4) Competitive landscape summary, 5) Opportunities and threats (SWOT elements), 6) Strategic recommendations, 7) Risk assessment, 8) Next steps and action items. Format professionally with clear sections and bullet points.",
        icon: "📋"
      }
    ],
    icon: "📊",
    rating: 4.6,
    runCount: 189,
    category: "business",
    tags: ["market", "research", "competitors", "trends"],
    estimatedTime: "6-10 minutes",
    difficulty: "Advanced"
  },
  {
    _id: '5',
    name: "Social Media Manager",
    description: "Plan Content → Create Posts → Generate Hashtags → Track Performance",
    agents: [
      {
        name: "Content Planner",
        prompt: "You are a social media strategist. Create a comprehensive content plan: 1) 30-day content calendar with post types and themes, 2) Content mix ratios (educational, promotional, behind-the-scenes), 3) Optimal posting times for different platforms, 4) Audience engagement strategies, 5) Content pillars and messaging themes, 6) Cross-platform adaptation guidelines, 7) Seasonal or trending topic integration.",
        icon: "📅"
      },
      {
        name: "Post Creator",
        prompt: "You are a social media content creator. Based on the content plan, create engaging posts: 1) 10 ready-to-publish posts with captions, 2) Platform-specific adaptations (Instagram, Twitter, LinkedIn), 3) Visual content suggestions and descriptions, 4) Call-to-action variations, 5) Engagement hooks and conversation starters, 6) Brand voice consistency, 7) Character count optimization for each platform.",
        icon: "✨"
      },
      {
        name: "Hashtag Expert",
        prompt: "You are a hashtag research specialist. Generate comprehensive hashtag strategies: 1) 50+ relevant hashtags categorized by popularity (trending, niche, branded), 2) Platform-specific hashtag recommendations, 3) Hashtag performance predictions, 4) Community and industry-specific tags, 5) Seasonal and event-based hashtags, 6) Hashtag mixing strategies for maximum reach, 7) Monitoring and tracking recommendations.",
        icon: "#️⃣"
      },
      {
        name: "Performance Tracker",
        prompt: "You are a social media analytics expert. Set up comprehensive performance tracking: 1) Key Performance Indicators (KPIs) to monitor, 2) Engagement rate benchmarks and targets, 3) Analytics tools and tracking setup, 4) Reporting schedule and format, 5) A/B testing recommendations, 6) ROI measurement strategies, 7) Performance optimization suggestions based on data patterns.",
        icon: "📈"
      }
    ],
    icon: "📱",
    rating: 4.5,
    runCount: 423,
    category: "marketing",
    tags: ["social", "media", "content", "marketing"],
    estimatedTime: "5-8 minutes",
    difficulty: "Medium"
  },
  {
    _id: '6',
    name: "Legal Document Analyzer",
    description: "Parse Document → Summarize Key Points → Assess Risks → Provide Advice",
    agents: [
      {
        name: "Document Parser",
        prompt: "You are a legal document analysis expert. Parse and structure the legal document by: 1) Identifying document type and jurisdiction, 2) Extracting key clauses and provisions, 3) Listing all parties and their obligations, 4) Identifying important dates, deadlines, and terms, 5) Noting payment terms and financial obligations, 6) Highlighting termination and renewal clauses, 7) Creating a structured outline of the document's contents.",
        icon: "📄"
      },
      {
        name: "Legal Summarizer",
        prompt: "You are a legal summary specialist. Create a comprehensive legal summary including: 1) Purpose and scope of the agreement, 2) Rights and responsibilities of each party, 3) Key terms and definitions, 4) Performance obligations and deliverables, 5) Payment terms and financial arrangements, 6) Dispute resolution mechanisms, 7) Governing law and jurisdiction, 8) Important limitations and exclusions.",
        icon: "⚖️"
      },
      {
        name: "Risk Assessor",
        prompt: "You are a legal risk assessment expert. Identify and evaluate potential risks: 1) High-risk clauses that could cause problems, 2) Liability and indemnification concerns, 3) Intellectual property risks, 4) Compliance and regulatory issues, 5) Financial exposure and penalties, 6) Termination and breach consequences, 7) Insurance and coverage gaps, 8) Enforceability concerns. Rate each risk as Critical/High/Medium/Low with explanations.",
        icon: "⚠️"
      },
      {
        name: "Legal Advisor",
        prompt: "You are a legal counsel providing strategic advice. Based on the analysis, provide: 1) Priority action items and recommendations, 2) Negotiation points and suggested modifications, 3) Risk mitigation strategies, 4) Compliance requirements and deadlines, 5) Documentation and record-keeping needs, 6) Next steps and timeline, 7) When to consult specialized legal counsel, 8) Best practices for ongoing management of this agreement.",
        icon: "🎓"
      }
    ],
    icon: "⚖️",
    rating: 4.8,
    runCount: 156,
    category: "legal",
    tags: ["legal", "documents", "risk", "analysis"],
    estimatedTime: "7-12 minutes",
    difficulty: "Advanced"
  }
];

module.exports = workflows;