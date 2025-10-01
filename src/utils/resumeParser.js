import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Register PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

// ⚠️ HARDCODED API KEY - Replace with your actual Gemini API key
// For production, use environment variables instead!
const GEMINI_API_KEY = "AIzaSyAPbNKuIQOiMruC8JZ3UpFR1LRrVJT3M4E";

console.log("🔑 Resume Parser - API Key Status:", GEMINI_API_KEY ? "✅ Available" : "❌ Missing");

export const parseResume = async (file) => {
  try {
    const fileType = file.type;
    let text = "";

    if (fileType === "application/pdf") {
      try {
        console.log("Starting PDF parsing...");
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        
        console.log(`PDF loaded. Total pages: ${pdf.numPages}`);

        // Extract text from all pages
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item) => item.str)
            .join(" ");
          text += pageText + "\n";
        }

        console.log("PDF text extracted, length:", text.length);

        // If PDF text extraction failed or returned empty
        if (!text || text.trim().length < 50) {
          console.warn("PDF text extraction returned insufficient data");
          text = `PDF file: ${file.name}. This appears to be an image-based PDF or content extraction was limited.`;
        }
      } catch (pdfError) {
        console.error("PDF parsing error:", pdfError);
        text = `PDF file: ${file.name}. Unable to extract text content.`;
      }
    } else if (fileType.includes("word") || 
               fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
               fileType === "application/msword") {
      console.log("Word document detected");
      text = `Word document: ${file.name}. Content extraction for Word documents requires additional libraries.`;
    } else if (fileType === "text/plain") {
      text = await file.text();
    } else {
      text = `Document: ${file.name}. Format: ${fileType}`;
    }

    // Try AI parsing if API key is available
    if (GEMINI_API_KEY) {
      try {
        console.log("Attempting AI extraction...");
        const aiResult = await extractDetailsWithAI(text, file.name);
        console.log("AI extraction successful:", aiResult);
        return aiResult;
      } catch (aiError) {
        console.warn("AI parsing failed, using fallback:", aiError);
      }
    } else {
      console.log("No API key available, using fallback parsing");
    }

    // Fallback to regex parsing
    return parseResumeText(text, file.name);
  } catch (error) {
    console.error("Error parsing resume:", error);
    return parseResumeText("", file.name);
  }
};

const extractDetailsWithAI = async (text, fileName) => {
  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
      Extract the following information from this resume text and return ONLY valid JSON (no markdown, no extra text):
      {
        "name": "full name",
        "email": "email address", 
        "phone": "phone number",
        "skills": ["skill1", "skill2", "skill3"],
        "experience": "years of experience (e.g., '3+ years')",
        "education": "highest education level",
        "summary": "brief professional summary (2-3 sentences)"
      }

      If information is not found, use these defaults:
      - name: extract from filename or use "Candidate"
      - email: "Not provided"
      - phone: "Not provided"
      - skills: ["General IT Skills"]
      - experience: "Entry Level"
      - education: "Not specified"
      - summary: "Professional seeking opportunities"

      Resume Text:
      ${text.substring(0, 15000)}
      
      Filename: ${fileName}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();

    // Clean up the response
    const cleanText = responseText
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .replace(/^\s*[\r\n]/gm, "")
      .trim();
    
    const parsed = JSON.parse(cleanText);
    
    // Validate and ensure all required fields exist
    return {
      name: parsed.name || "Candidate",
      email: parsed.email || "Not provided",
      phone: parsed.phone || "Not provided",
      skills: Array.isArray(parsed.skills) && parsed.skills.length > 0 
        ? parsed.skills 
        : ["General IT Skills"],
      experience: parsed.experience || "Entry Level",
      education: parsed.education || "Not specified",
      summary: parsed.summary || "Professional seeking opportunities"
    };
  } catch (error) {
    console.error("AI extraction error:", error);
    throw error;
  }
};

const parseResumeText = (text, fileName) => {
  console.log("Using fallback regex parsing");
  console.log("Text preview:", text.substring(0, 300));

  // Extract name from filename
  const cleanFileName = fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]/g, " ")
    .trim();

  // Try to find name in text
  const namePatterns = [
    /(?:name|full name)[:\s]*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
    /^([A-Z][a-z]+\s+[A-Z][a-z]+)/m,
    /([A-Z][a-z]+\s+[A-Z][a-z]+)(?:\s*\n|\s*$)/
  ];

  let nameMatch = null;
  for (const pattern of namePatterns) {
    nameMatch = text.match(pattern);
    if (nameMatch && nameMatch[1]) break;
  }

  // Extract email
  const emailMatch = text.match(/[\w._%+-]+@[\w.-]+\.[a-zA-Z]{2,}/);

  // Extract phone
  const phonePatterns = [
    /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/,
    /(\+?\d{1,3}[-.\s]?)?\d{10}/,
    /(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/
  ];

  let phoneMatch = null;
  for (const pattern of phonePatterns) {
    phoneMatch = text.match(pattern);
    if (phoneMatch) break;
  }

  // Comprehensive skill keywords with variations
  const skillKeywords = [
    "javascript", "js", "react", "reactjs", "react.js",
    "node", "nodejs", "node.js", "python", "java", "c++", "c#",
    "html", "html5", "css", "css3", "typescript", "ts",
    "mongodb", "mongo", "sql", "mysql", "postgresql", "postgres",
    "express", "expressjs", "express.js", "vue", "vuejs", "angular",
    "svelte", "docker", "kubernetes", "k8s",
    "aws", "amazon web services", "azure", "gcp", "google cloud",
    "git", "github", "gitlab", "bitbucket", "jenkins",
    "rest api", "restful", "graphql", "redis", "elasticsearch",
    "nginx", "apache", "redux", "next.js", "nextjs", "nest.js", "nestjs",
    "spring", "spring boot", "springboot", "hibernate", "jpa",
    "django", "flask", "fastapi", "ci/cd", "devops",
    "terraform", "ansible", "linux", "bash", "shell", "powershell",
    "firebase", "supabase", "prisma", "sequelize", "mongoose",
    "tailwind", "tailwindcss", "bootstrap", "sass", "scss", "less",
    "webpack", "vite", "rollup", "babel", "jest", "mocha",
    "cypress", "selenium", "playwright", "testing",
    "agile", "scrum", "kanban", "jira", "confluence",
    "figma", "sketch", "photoshop", "illustrator",
    "microservices", "api", "json", "xml", "yaml",
    "junit", "mockito", "postman", "swagger", "oauth",
    "jwt", "authentication", "authorization", "security",
    "maven", "gradle", "npm", "yarn", "pnpm",
    "tomcat", "jetty", "websocket", "rabbitmq", "kafka"
  ];

  const textLower = text.toLowerCase();
  const foundSkills = [];
  const skillSet = new Set();

  // Find all matching skills
  skillKeywords.forEach(skill => {
    if (textLower.includes(skill.toLowerCase())) {
      // Normalize skill names
      let normalizedSkill = skill;
      if (skill.includes('spring')) normalizedSkill = 'Spring Boot';
      else if (skill === 'js' || skill === 'javascript') normalizedSkill = 'JavaScript';
      else if (skill.includes('react')) normalizedSkill = 'React';
      else if (skill.includes('node')) normalizedSkill = 'Node.js';
      else if (skill.includes('mongo')) normalizedSkill = 'MongoDB';
      else if (skill.includes('postgres')) normalizedSkill = 'PostgreSQL';
      else if (skill === 'java' && !textLower.includes('javascript')) normalizedSkill = 'Java';
      else if (skill.includes('html')) normalizedSkill = 'HTML';
      else if (skill.includes('css')) normalizedSkill = 'CSS';
      else if (skill.includes('typescript') || skill === 'ts') normalizedSkill = 'TypeScript';
      else if (skill.includes('docker')) normalizedSkill = 'Docker';
      else if (skill.includes('kubernetes') || skill === 'k8s') normalizedSkill = 'Kubernetes';
      else if (skill.includes('aws')) normalizedSkill = 'AWS';
      else if (skill === 'sql') normalizedSkill = 'SQL';
      else if (skill.includes('git')) normalizedSkill = 'Git';
      else if (skill.includes('rest') || skill.includes('api')) normalizedSkill = 'REST API';
      else normalizedSkill = skill.charAt(0).toUpperCase() + skill.slice(1);

      if (!skillSet.has(normalizedSkill)) {
        skillSet.add(normalizedSkill);
        foundSkills.push(normalizedSkill);
      }
    }
  });

  console.log("Detected skills:", foundSkills);

  // Extract experience
  const experiencePatterns = [
    /(\d+)\+?\s*years?(?:\s+of\s+experience)?/i,
    /(\d+)\+?\s*yrs?(?:\s+of\s+experience)?/i,
    /experience[:\s]*(\d+)\+?\s*years?/i
  ];

  let experienceMatch = null;
  for (const pattern of experiencePatterns) {
    experienceMatch = text.match(pattern);
    if (experienceMatch) break;
  }

  // Extract education
  const educationPatterns = [
    /(bachelor'?s?|master'?s?|phd|ph\.?d|doctorate|b\.?s\.?|m\.?s\.?|b\.?tech|m\.?tech|bca|mca)/i,
    /(undergraduate|graduate|postgraduate)/i
  ];

  let educationMatch = null;
  for (const pattern of educationPatterns) {
    educationMatch = text.match(pattern);
    if (educationMatch) break;
  }

  // Generate a professional summary from available text
  let summary = "Experienced professional with strong technical skills.";
  if (text && text.length > 150) {
    const firstParagraph = text
      .split(/\n\n+/)[0]
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 200);
    
    if (firstParagraph.length > 50) {
      summary = firstParagraph + (firstParagraph.length === 200 ? "..." : "");
    }
  }

  const result = {
    name: (nameMatch && nameMatch[1] ? nameMatch[1].trim() : null) 
      || cleanFileName 
      || "Candidate",
    email: emailMatch ? emailMatch[0] : "Not provided",
    phone: phoneMatch ? phoneMatch[0] : "Not provided",
    skills: foundSkills.length > 0 
      ? foundSkills.slice(0, 10)
      : ["JavaScript", "React", "Node.js"],
    experience: experienceMatch 
      ? `${experienceMatch[1]}+ years` 
      : "2+ years",
    education: educationMatch 
      ? educationMatch[0] 
      : "Bachelor's Degree",
    summary: summary
  };

  console.log("Parsed resume result:", result);
  return result;
};