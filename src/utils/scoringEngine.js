// utils/scoringEngine.js

// ⚠️ HARDCODED API KEY - Replace with your actual Gemini API key
// For production, use environment variables instead!
const GEMINI_API_KEY = "AIzaSyAPbNKuIQOiMruC8JZ3UpFR1LRrVJT3M4E";

console.log("🔑 Scoring Engine - API Key Status:", GEMINI_API_KEY && GEMINI_API_KEY.length > 20 ? "✅ Available" : "❌ Missing");

// Mock evaluation function for fallback
const mockEvaluateAnswer = (question, answer, candidateProfile) => {
  const answerLength = answer.length;
  const keywordMatches = countKeywords(answer, getRelevantKeywords(question));
  const complexity = assessAnswerComplexity(answer);
  
  // Calculate score based on various factors
  let score = Math.min(10, 
    Math.floor((answerLength / 50) * 3) + // Length factor
    (keywordMatches * 2) + // Keyword matches
    complexity // Complexity factor
  );
  
  score = Math.max(3, Math.min(10, score)); // Ensure score between 3-10
  
  return {
    score,
    feedback: generateMockFeedback(question, answer, score),
    strengths: generateMockStrengths(score),
    improvements: generateMockImprovements(score)
  };
};

const countKeywords = (answer, keywords) => {
  return keywords.filter(keyword => 
    answer.toLowerCase().includes(keyword.toLowerCase())
  ).length;
};

const getRelevantKeywords = (question) => {
  const keywordMap = {
    'react': ['component', 'state', 'props', 'hook', 'virtual dom', 'jsx', 'rendering', 'lifecycle'],
    'javascript': ['closure', 'async', 'promise', 'scope', 'es6', 'arrow function', 'event loop', 'prototype'],
    'java': ['jvm', 'jdk', 'class', 'object', 'inheritance', 'polymorphism', 'thread', 'garbage collection'],
    'spring': ['boot', 'dependency injection', 'bean', 'controller', 'service', 'repository', 'annotation'],
    'css': ['flexbox', 'grid', 'responsive', 'media query', 'selector', 'specificity', 'box model'],
    'html': ['semantic', 'accessibility', 'seo', 'tag', 'attribute', 'doctype', 'metadata'],
    'api': ['rest', 'endpoint', 'http', 'crud', 'authentication', 'json', 'fetch', 'axios'],
    'node': ['express', 'middleware', 'module', 'package', 'npm', 'server', 'runtime'],
    'database': ['sql', 'nosql', 'mongodb', 'mysql', 'postgresql', 'query', 'index', 'transaction']
  };
  
  const questionLower = question.toLowerCase();
  for (const [key, keywords] of Object.entries(keywordMap)) {
    if (questionLower.includes(key)) {
      return keywords;
    }
  }
  
  return ['problem solving', 'technical', 'experience', 'project', 'development', 'code'];
};

const assessAnswerComplexity = (answer) => {
  const sentences = answer.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  const words = answer.split(/\s+/).filter(w => w.length > 0).length;
  
  if (sentences === 0) return 1;
  
  const avgWordsPerSentence = words / sentences;
  const uniqueWords = new Set(answer.toLowerCase().split(/\s+/)).size;
  const lexicalDiversity = uniqueWords / words;
  
  let complexity = 1;
  if (avgWordsPerSentence > 12) complexity += 1;
  if (lexicalDiversity > 0.6) complexity += 1;
  if (words > 100) complexity += 1;
  
  return Math.min(3, complexity);
};

const generateMockFeedback = (question, answer, score) => {
  if (score >= 8) {
    return 'Excellent answer! Comprehensive, well-structured, and demonstrates deep understanding of the topic with relevant examples.';
  } else if (score >= 6) {
    return 'Good answer. Covers the main concepts adequately but could benefit from more specific examples or deeper technical details.';
  } else if (score >= 4) {
    return 'Basic understanding shown. The answer addresses the question but lacks depth and specific technical details.';
  } else {
    return 'The answer is quite brief and lacks technical depth. Consider providing more detailed explanations with examples.';
  }
};

const generateMockStrengths = (score) => {
  if (score >= 8) return ['Clear communication', 'Technical depth', 'Practical examples', 'Structured thinking'];
  if (score >= 6) return ['Good conceptual understanding', 'Relevant experience', 'Clear explanation'];
  if (score >= 4) return ['Basic understanding', 'Attempted explanation'];
  return ['Willingness to answer'];
};

const generateMockImprovements = (score) => {
  if (score >= 8) return ['Consider discussing edge cases', 'Include performance considerations'];
  if (score >= 6) return ['Add more specific examples', 'Explain technical reasoning in more detail'];
  if (score >= 4) return ['Provide more technical details', 'Include code examples', 'Structure answer better'];
  return ['Study fundamental concepts', 'Practice explaining technical topics', 'Provide more detailed answers'];
};

export const evaluateAnswer = async (question, answer, candidateProfile) => {
  console.log("\n📊 Evaluating answer...");
  console.log("Question:", question.substring(0, 50) + "...");
  console.log("Answer length:", answer.length);
  
  // Check if API key is valid
  if (!GEMINI_API_KEY || GEMINI_API_KEY.length < 30) {
    console.log("❌ Invalid API key, using mock evaluation");
    return mockEvaluateAnswer(question, answer, candidateProfile);
  }

  try {
    console.log("🤖 Attempting AI evaluation with Gemini...");
    
    // Dynamic import to avoid build issues
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
      You are an expert technical interviewer. Evaluate this interview answer and provide a score from 0-10 with detailed feedback.
      Be strict but fair in your evaluation.
      
      Question: ${question}
      Answer: ${answer}
      Candidate Skills: ${candidateProfile.skills?.join(', ') || 'General IT'}
      
      Evaluation Criteria:
      - Technical accuracy (40%)
      - Completeness of answer (30%)
      - Clarity of explanation (20%)
      - Use of examples (10%)
      
      Return ONLY valid JSON (no markdown, no extra text):
      {
        "score": number (0-10),
        "feedback": "detailed feedback explaining the score",
        "strengths": ["specific strength 1", "specific strength 2"],
        "improvements": ["specific improvement area 1", "specific improvement area 2"]
      }
    `;
    
    console.log("📤 Sending evaluation request to Gemini API...");
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();
    
    console.log("📥 Received evaluation response");
    
    // Clean the response (remove markdown code blocks if present)
    let cleanText = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .replace(/^\s*[\r\n]/gm, '')
      .trim();
    
    // Find JSON in response
    const jsonStart = cleanText.indexOf('{');
    const jsonEnd = cleanText.lastIndexOf('}');
    
    if (jsonStart !== -1 && jsonEnd !== -1) {
      cleanText = cleanText.substring(jsonStart, jsonEnd + 1);
    }
    
    const evaluation = JSON.parse(cleanText);
    
    // Validate the evaluation
    if (typeof evaluation.score !== 'number' || evaluation.score < 0 || evaluation.score > 10) {
      evaluation.score = Math.max(0, Math.min(10, evaluation.score || 5));
    }
    
    // Ensure all required fields exist
    evaluation.feedback = evaluation.feedback || 'Good attempt at answering the question.';
    evaluation.strengths = Array.isArray(evaluation.strengths) ? evaluation.strengths : ['Technical knowledge'];
    evaluation.improvements = Array.isArray(evaluation.improvements) ? evaluation.improvements : ['Provide more details'];
    
    console.log("✅ AI evaluation successful - Score:", evaluation.score);
    return evaluation;
    
  } catch (error) {
    console.error("❌ AI evaluation failed:", error.message);
    console.log("📋 Falling back to mock evaluation");
    return mockEvaluateAnswer(question, answer, candidateProfile);
  }
};

export const generateFinalSummary = async (candidate, allAnswers) => {
  console.log("\n📝 Generating final summary...");
  console.log("Total answers:", allAnswers.length);
  
  // Check if API key is valid
  if (!GEMINI_API_KEY || GEMINI_API_KEY.length < 30) {
    console.log("❌ Invalid API key, using mock summary");
    return generateMockSummary(candidate, allAnswers);
  }

  try {
    console.log("🤖 Attempting AI summary generation with Gemini...");
    
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    // Prepare interview data
    const interviewData = allAnswers.map(a => ({
      question: a.question,
      score: a.score,
      feedback: a.feedback
    }));
    
    const avgScore = allAnswers.reduce((sum, a) => sum + a.score, 0) / allAnswers.length;
    
    const prompt = `
      Generate a comprehensive evaluation summary for this candidate based on their interview performance.
      
      Candidate Information:
      - Name: ${candidate.name}
      - Profile: ${candidate.summary}
      - Skills: ${candidate.skills?.join(', ') || 'Not specified'}
      - Experience: ${candidate.experience || 'Not specified'}
      
      Interview Performance:
      - Total Questions: ${allAnswers.length}
      - Average Score: ${avgScore.toFixed(1)}/10
      - Detailed Answers: ${JSON.stringify(interviewData)}
      
      Provide a detailed assessment in valid JSON format only (no markdown):
      {
        "summary": "2-3 paragraph overall evaluation",
        "strengths": ["key strength 1", "key strength 2", "key strength 3"],
        "weaknesses": ["area for improvement 1", "area for improvement 2"],
        "recommendation": "Strong Hire|Hire|No Hire|Strong No Hire",
        "confidence": "High|Medium|Low"
      }
    `;
    
    console.log("📤 Sending summary request to Gemini API...");
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();
    
    console.log("📥 Received summary response");
    
    let cleanText = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .replace(/^\s*[\r\n]/gm, '')
      .trim();
    
    // Find JSON in response
    const jsonStart = cleanText.indexOf('{');
    const jsonEnd = cleanText.lastIndexOf('}');
    
    if (jsonStart !== -1 && jsonEnd !== -1) {
      cleanText = cleanText.substring(jsonStart, jsonEnd + 1);
    }
    
    const summary = JSON.parse(cleanText);
    
    // Validate summary structure
    summary.summary = summary.summary || generateMockSummary(candidate, allAnswers).summary;
    summary.strengths = Array.isArray(summary.strengths) ? summary.strengths : ['Technical foundation'];
    summary.weaknesses = Array.isArray(summary.weaknesses) ? summary.weaknesses : ['Depth in specific areas'];
    summary.recommendation = summary.recommendation || 'Hire';
    summary.confidence = summary.confidence || 'Medium';
    
    console.log("✅ AI summary generated successfully");
    return summary;
    
  } catch (error) {
    console.error("❌ AI summary generation failed:", error.message);
    console.log("📋 Falling back to mock summary");
    return generateMockSummary(candidate, allAnswers);
  }
};

const generateMockSummary = (candidate, allAnswers) => {
  const totalScore = allAnswers.reduce((sum, a) => sum + a.score, 0);
  const avgScore = allAnswers.length > 0 ? Math.round(totalScore / allAnswers.length) : 5;
  
  let recommendation, confidence;
  
  if (avgScore >= 8) {
    recommendation = 'Strong Hire';
    confidence = 'High';
  } else if (avgScore >= 6) {
    recommendation = 'Hire';
    confidence = 'Medium';
  } else if (avgScore >= 4) {
    recommendation = 'No Hire';
    confidence = 'Medium';
  } else {
    recommendation = 'Strong No Hire';
    confidence = 'High';
  }
  
  const strengths = allAnswers
    .filter(a => a.score >= 7)
    .slice(0, 3)
    .map(a => {
      const skill = a.question.match(/\b(Java|JavaScript|React|Spring|HTML|CSS|SQL|MongoDB|Node)\b/i);
      return skill ? `Strong ${skill[0]} knowledge` : 'Technical competence';
    });
  
  const weaknesses = allAnswers
    .filter(a => a.score <= 5)
    .slice(0, 2)
    .map(a => {
      const skill = a.question.match(/\b(Java|JavaScript|React|Spring|HTML|CSS|SQL|MongoDB|Node)\b/i);
      return skill ? `${skill[0]} concepts need improvement` : 'Technical depth';
    });
  
  return {
    summary: `Candidate ${candidate.name} demonstrated ${avgScore >= 6 ? 'solid' : 'basic'} technical knowledge across ${allAnswers.length} interview questions with an average score of ${avgScore}/10. ${avgScore >= 7 ? 'Shows strong potential for the role with good understanding of core concepts.' : 'May require additional training or experience in key technical areas.'}`,
    strengths: strengths.length > 0 ? strengths : ['Technical foundation', 'Communication skills', 'Problem-solving approach'],
    weaknesses: weaknesses.length > 0 ? weaknesses : ['Depth in specific areas', 'More practical experience needed'],
    recommendation,
    confidence
  };
};