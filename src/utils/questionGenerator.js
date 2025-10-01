// questionGenerator.js

// ⚠️ HARDCODED API KEY - Replace with your actual Gemini API key
// For production, use environment variables instead!
const GEMINI_API_KEY = "AIzaSyAPbNKuIQOiMruC8JZ3UpFR1LRrVJT3M4E";

const MOCK_QUESTIONS = {
  'Software Engineer': [
    { level: 'Easy', text: 'What is React and what problem does it solve?', timer: 30, skill: 'React' },
    { level: 'Easy', text: 'Explain the difference between let, const, and var in JavaScript.', timer: 30, skill: 'JavaScript' },
    { level: 'Medium', text: 'How would you optimize the performance of a React application?', timer: 60, skill: 'React' },
    { level: 'Medium', text: 'Explain the concept of closures in JavaScript with an example.', timer: 60, skill: 'JavaScript' },
    { level: 'Hard', text: 'Describe how you would implement a custom hook for API calls in React.', timer: 120, skill: 'React' },
    { level: 'Hard', text: 'Explain the event loop in JavaScript and how it handles asynchronous operations.', timer: 120, skill: 'JavaScript' }
  ]
};

// Generate questions based on candidate skills (fallback)
const generateSkillBasedQuestions = (candidateProfile) => {
  console.log("📋 Generating skill-based mock questions");
  
  const skills = candidateProfile.skills || [];
  const allQuestions = [];
  
  const skillQuestions = {
    'java': [
      { level: 'Easy', text: 'Explain the difference between JDK, JRE, and JVM.', timer: 30, skill: 'Java' },
      { level: 'Easy', text: 'What are the main features of Java?', timer: 30, skill: 'Java' },
      { level: 'Medium', text: 'Explain the concept of multithreading in Java and its benefits.', timer: 60, skill: 'Java' },
      { level: 'Medium', text: 'What is the difference between abstract class and interface in Java?', timer: 60, skill: 'Java' },
      { level: 'Hard', text: 'Explain Java memory model and garbage collection mechanisms.', timer: 120, skill: 'Java' },
      { level: 'Hard', text: 'How would you handle concurrent requests in a Java application?', timer: 120, skill: 'Java' }
    ],
    'spring boot': [
      { level: 'Easy', text: 'What is Spring Boot and how does it differ from Spring Framework?', timer: 30, skill: 'Spring Boot' },
      { level: 'Easy', text: 'Explain dependency injection in Spring Boot.', timer: 30, skill: 'Spring Boot' },
      { level: 'Medium', text: 'How do you create RESTful APIs using Spring Boot?', timer: 60, skill: 'Spring Boot' },
      { level: 'Medium', text: 'Explain Spring Boot annotations like @RestController, @Service, @Repository.', timer: 60, skill: 'Spring Boot' },
      { level: 'Hard', text: 'How would you implement microservices architecture using Spring Boot?', timer: 120, skill: 'Spring Boot' },
      { level: 'Hard', text: 'Explain Spring Boot security and how to implement JWT authentication.', timer: 120, skill: 'Spring Boot' }
    ],
    'react': [
      { level: 'Easy', text: 'What is JSX in React and why is it used?', timer: 30, skill: 'React' },
      { level: 'Easy', text: 'Explain the difference between state and props in React.', timer: 30, skill: 'React' },
      { level: 'Medium', text: 'What are React hooks and why were they introduced?', timer: 60, skill: 'React' },
      { level: 'Medium', text: 'Explain React component lifecycle methods.', timer: 60, skill: 'React' },
      { level: 'Hard', text: 'How would you implement code splitting in a React application?', timer: 120, skill: 'React' },
      { level: 'Hard', text: 'Explain Virtual DOM and reconciliation algorithm in React.', timer: 120, skill: 'React' }
    ],
    'javascript': [
      { level: 'Easy', text: 'What is the difference between == and === in JavaScript?', timer: 30, skill: 'JavaScript' },
      { level: 'Easy', text: 'Explain the difference between let, const, and var.', timer: 30, skill: 'JavaScript' },
      { level: 'Medium', text: 'Explain promises and async/await in JavaScript.', timer: 60, skill: 'JavaScript' },
      { level: 'Medium', text: 'What are closures in JavaScript? Provide an example.', timer: 60, skill: 'JavaScript' },
      { level: 'Hard', text: 'Explain the event loop in JavaScript.', timer: 120, skill: 'JavaScript' },
      { level: 'Hard', text: 'Explain prototypal inheritance in JavaScript.', timer: 120, skill: 'JavaScript' }
    ],
    'mongodb': [
      { level: 'Easy', text: 'What is MongoDB and how does it differ from SQL databases?', timer: 30, skill: 'MongoDB' },
      { level: 'Medium', text: 'Explain indexing in MongoDB and its importance.', timer: 60, skill: 'MongoDB' },
      { level: 'Hard', text: 'How would you design a scalable MongoDB schema?', timer: 120, skill: 'MongoDB' }
    ],
    'mysql': [
      { level: 'Easy', text: 'What is the difference between INNER JOIN and LEFT JOIN?', timer: 30, skill: 'MySQL' },
      { level: 'Medium', text: 'Explain database normalization and its forms.', timer: 60, skill: 'MySQL' },
      { level: 'Hard', text: 'How would you optimize a slow MySQL query?', timer: 120, skill: 'MySQL' }
    ]
  };
  
  const normalizeSkill = (skill) => {
    const s = skill.toLowerCase().trim();
    if (s.includes('spring')) return 'spring boot';
    if (s.includes('react')) return 'react';
    if (s.includes('mongo')) return 'mongodb';
    if (s.includes('mysql')) return 'mysql';
    if (s === 'js' || s === 'javascript') return 'javascript';
    return s;
  };
  
  const matchedSkills = skills
    .map(normalizeSkill)
    .filter(s => skillQuestions[s]);
  
  if (matchedSkills.length > 0) {
    matchedSkills.forEach(skill => {
      const skillQs = skillQuestions[skill];
      if (skillQs) allQuestions.push(...skillQs);
    });
    
    const easy = allQuestions.filter(q => q.level === 'Easy').slice(0, 2);
    const medium = allQuestions.filter(q => q.level === 'Medium').slice(0, 2);
    const hard = allQuestions.filter(q => q.level === 'Hard').slice(0, 2);
    
    if (easy.length === 2 && medium.length === 2 && hard.length === 2) {
      return [...easy, ...medium, ...hard];
    }
  }
  
  return [
    ...skillQuestions['java'].slice(0, 2),
    ...skillQuestions['spring boot'].slice(0, 2),
    ...skillQuestions['react'].slice(0, 2)
  ];
};

export const generateQuestions = async (candidateProfile, jobRole = 'Software Engineer') => {
  console.log("\n" + "=".repeat(50));
  console.log("🎯 QUESTION GENERATION STARTED");
  console.log("=".repeat(50));
  console.log("📝 Candidate:", candidateProfile.name);
  console.log("💼 Job Role:", jobRole);
  console.log("🔑 API Key Status:", GEMINI_API_KEY ? "✅ Available" : "❌ Missing");
  console.log("🎓 Skills:", candidateProfile.skills?.join(", ") || "None");
  
  // Check if API key is valid
  if (!GEMINI_API_KEY || GEMINI_API_KEY.length < 30) {
    console.log("❌ Invalid or missing API key");
    console.log("📋 Using skill-based mock questions");
    return generateSkillBasedQuestions(candidateProfile);
  }

  try {
    console.log("\n🤖 Attempting AI question generation with Gemini...");
    
    // Import Google Generative AI
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    console.log("✅ Gemini AI initialized successfully");
    
    // Create detailed prompt
    const prompt = `You are an expert technical interviewer. Generate EXACTLY 6 technical interview questions for a ${jobRole} position.

Candidate Profile:
- Name: ${candidateProfile.name}
- Skills: ${candidateProfile.skills?.join(', ') || 'General Software Development'}
- Experience: ${candidateProfile.experience || 'Entry Level'}
- Education: ${candidateProfile.education || 'Not specified'}

Requirements:
1. Generate EXACTLY 6 questions
2. 2 Easy questions (30 seconds timer each)
3. 2 Medium questions (60 seconds timer each)
4. 2 Hard questions (120 seconds timer each)
5. Questions MUST be based on the candidate's actual skills
6. Make questions practical and test real-world knowledge
7. Each question should target a specific skill from the candidate's profile

Return ONLY this JSON format (no markdown, no extra text):
{
  "questions": [
    {
      "level": "Easy",
      "text": "Your question here",
      "timer": 30,
      "skill": "Skill name from profile"
    }
  ]
}`;
    
    console.log("📤 Sending request to Gemini API...");
    
    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();
    
    console.log("📥 Response received from Gemini");
    console.log("📄 Response preview:", responseText.substring(0, 100) + "...");
    
    // Clean and parse response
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
    
    console.log("🔄 Parsing JSON response...");
    const data = JSON.parse(cleanText);
    
    // Validate response
    if (!data.questions || !Array.isArray(data.questions)) {
      throw new Error('Invalid response format: missing questions array');
    }
    
    if (data.questions.length !== 6) {
      throw new Error(`Invalid number of questions: ${data.questions.length} (expected 6)`);
    }
    
    // Validate each question
    data.questions.forEach((q, index) => {
      if (!q.level || !q.text || !q.timer || !q.skill) {
        throw new Error(`Question ${index + 1} is missing required fields`);
      }
    });
    
    console.log("\n✅ AI QUESTIONS GENERATED SUCCESSFULLY!");
    console.log("📊 Questions breakdown:");
    data.questions.forEach((q, i) => {
      console.log(`   ${i + 1}. [${q.level}] ${q.skill} - ${q.text.substring(0, 50)}...`);
    });
    console.log("=".repeat(50) + "\n");
    
    return data.questions;
    
  } catch (error) {
    console.error("\n❌ AI GENERATION FAILED!");
    console.error("Error type:", error.name);
    console.error("Error message:", error.message);
    
    if (error.message?.includes('API key')) {
      console.error("🔑 API Key issue detected");
    } else if (error.message?.includes('quota')) {
      console.error("📊 API quota exceeded");
    } else if (error.message?.includes('network')) {
      console.error("🌐 Network error");
    }
    
    console.log("\n📋 Falling back to skill-based mock questions");
    console.log("=".repeat(50) + "\n");
    
    return generateSkillBasedQuestions(candidateProfile);
  }
};