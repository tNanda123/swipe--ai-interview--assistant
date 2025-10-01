// pages/Interviewee.jsx
import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import styled, { keyframes, css } from "styled-components";
import { useNavigate } from "react-router-dom";
import ResumeUpload from "../components/ResumeUpload";
import ChatQuestion from "../components/ChatQuestion";
import {
  startSession,
  updateSession,
  endSession,
} from "../redux/slices/sessionSlice";
import { addCandidate } from "../redux/slices/candidateSlice";
import { generateQuestions } from "../utils/questionGenerator";
import { evaluateAnswer, generateFinalSummary } from "../utils/scoringEngine";
import { v4 as uuid } from "uuid";

// Animations
const gradient = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

const slideInFromRight = keyframes`
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const slideIn = keyframes`
  from { transform: translateX(-100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const bounce = keyframes`
  0%, 20%, 53%, 80%, 100% {transform: translate3d(0, 0, 0);}
  40%, 43% {
    transform: translate3d(0, -8px, 0);
  }
  70% {
    transform: translate3d(0, -4px, 0);
  }
  90% {
    transform: translate3d(0, -2px, 0);
  }
`;

// Styled Components
const Container = styled.div`
  min-height: 100vh;
  background: ${(props) =>
    props.theme === "dark"
      ? "linear-gradient(-45deg, #000, #000, #000, #000)"
      : "linear-gradient(-45deg,  #fdfbfb, #ebedee,  #fdfbfb, #ebedee)"};
  
  animation: ${gradient} 15s ease infinite;
  padding: 1rem;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: ${(props) =>
    props.theme === "dark"
      ? "rgba(0, 0, 0, 0.95)"
      : "rgba(255, 255, 255, 0.95)"};
  backdrop-filter: blur(20px);
  border-radius: 20px;
  margin-bottom: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  animation: ${fadeIn} 0.6s ease;
  @media (max-width: 768px) {
    padding: 1rem;
    flex-direction: column;
    gap: 1rem;
  }
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const Avatar = styled.img`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 3px solid #667eea;
`;

const UserDetails = styled.div`
  h3 {
    margin: 0;
    color: ${(props) => (props.theme === "dark" ? "#ffffff" : "#1f2937")};
  }
  p {
    margin: 0;
    color: ${(props) => (props.theme === "dark" ? "#d1d5db" : "#6b7280")};
    font-size: 0.9rem;
  }
`;

const LogoutButton = styled.button`
  background: linear-gradient(45deg, #ef4444, #dc2626);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(239, 68, 68, 0.4);
  }
`;

const MainContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 2rem;
  align-items: start;
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const InterviewPanel = styled.div`
  background: ${(props) =>
    props.theme === "dark"
      ? "rgba(0, 0, 0, 0.95)"
      : "rgba(255, 255, 255, 0.95)"};
  backdrop-filter: blur(20px);
  border-radius: 25px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  animation: ${fadeIn} 0.8s ease;
  @media (max-width: 768px) {
    padding: 1rem;
  }
`;

const SidePanel = styled.div`
  background: ${(props) =>
    props.theme === "dark"
      ? "rgba(0, 0, 0, 0.95)"
      : "rgba(255, 255, 255, 0.95)"};
  backdrop-filter: blur(20px);
  border-radius: 25px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  animation: ${slideInFromRight} 0.8s ease;
  @media (max-width: 1024px) {
    order: -1;
  }
`;

const ProgressContainer = styled.div`
  margin: 2rem 0;
`;

const ProgressInfo = styled.div`
  display: flex;
  justify-content: space-between;
  color: ${(props) => (props.theme === "dark" ? "#ffffff" : "#1f2937")};
  margin-bottom: 0.5rem;
  font-weight: 600;
`;

const ProgressBar = styled.div`
  background: rgba(0, 0, 0, 0.1);
  border-radius: 15px;
  height: 12px;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  background: linear-gradient(90deg, #10b981, #34d399);
  height: 100%;
  width: ${(props) => props.$progress}%;
  transition: width 0.5s ease;
  border-radius: 15px;
  position: relative;

  &::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.4),
      transparent
    );
    animation: shimmer 2s infinite;
  }

  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
`;

const StatsCard = styled.div`
  background: linear-gradient(135deg, ${(props) => props.$color || "#667eea"});
  color: white;
  padding: 1.5rem;
  border-radius: 15px;
  margin-bottom: 1rem;
  text-align: center;

  .value {
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
  }

  .label {
    font-size: 0.9rem;
    opacity: 0.9;
  }
`;

// New Completion Screen Components
const CompletionScreen = styled.div`
  text-align: center;
  padding: 1rem;
  animation: ${fadeIn} 0.8s ease;
`;

const SummaryContainer = styled.div`
  background: ${(props) => (props.theme === "dark" ? "#1f2937" : "#ffffff")};
  border-radius: 20px;
  padding: 2rem;
  margin: 2rem 0;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  text-align: left;
  animation: ${slideIn} 0.6s ease;
`;

const SectionTitle = styled.h3`
  color: ${(props) => (props.theme === "dark" ? "#ffffff" : "#1f2937")};
  margin-bottom: 1.5rem;
  border-bottom: 2px solid
    ${(props) => (props.theme === "dark" ? "#374151" : "#e5e7eb")};
  padding-bottom: 0.5rem;
  font-size: 1.5rem;
`;

const QuestionSummary = styled.div`
  background: ${(props) => (props.theme === "dark" ? "#374151" : "#f8fafc")};
  border-radius: 15px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border-left: 6px solid
    ${(props) => {
      if (props.score >= 8) return "#10b981";
      if (props.score >= 6) return "#f59e0b";
      return "#ef4444";
    }};
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  }
`;

const ScoreBadge = styled.span`
  background: ${(props) => {
    if (props.score >= 8) return "#10b981";
    if (props.score >= 6) return "#f59e0b";
    return "#ef4444";
  }};
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: bold;
  margin-left: 1rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 1.5rem 1rem;
  background: ${(props) =>
    props.background || (props.theme === "dark" ? "#374151" : "#f8fafc")};
  border-radius: 15px;
  border: 2px solid ${(props) => props.borderColor || "transparent"};

  .value {
    font-size: 2.5rem;
    font-weight: bold;
    color: ${(props) =>
      props.color || (props.theme === "dark" ? "#ffffff" : "#1f2937")};
    margin-bottom: 0.5rem;
  }

  .label {
    font-size: 0.9rem;
    color: ${(props) => (props.theme === "dark" ? "#d1d5db" : "#6b7280")};
    font-weight: 600;
  }
`;

const CelebrationSection = styled.div`
  background: linear-gradient(135deg, #10b981, #34d399);
  color: white;
  padding: 3rem 2rem;
  border-radius: 20px;
  margin: 2rem 0;
  text-align: center;
  animation: ${pulse} 2s ease infinite;

  h2 {
    margin: 0 0 1rem 0;
    font-size: 2.5rem;
    font-weight: 700;
  }

  p {
    margin: 0;
    font-size: 1.2rem;
    opacity: 0.9;
  }
`;

const CelebrationIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1.5rem;
  animation: ${bounce} 2s infinite;
`;

const SkillProgress = styled.div`
  margin: 1rem 0;
`;

const ProgressLabel = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: ${(props) => (props.theme === "dark" ? "#d1d5db" : "#374151")};
`;

const ProgressBarSmall = styled.div`
  background: ${(props) => (props.theme === "dark" ? "#4b5563" : "#e5e7eb")};
  border-radius: 10px;
  height: 8px;
  overflow: hidden;
`;

const ProgressFillSmall = styled.div`
  background: ${(props) => {
    if (props.$score >= 8) return "#10b981";
    if (props.$score >= 6) return "#f59e0b";
    return "#ef4444";
  }};
  height: 100%;
  width: ${(props) => props.$progress}%;
  border-radius: 10px;
  transition: width 0.5s ease;
`;

const ThankYouSection = styled.div`
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 3rem 2rem;
  border-radius: 20px;
  text-align: center;
  margin-top: 2rem;

  h3 {
    margin: 0 0 1rem 0;
    font-size: 1.8rem;
  }

  p {
    margin: 0 0 1.5rem 0;
    font-size: 1.1rem;
    opacity: 0.9;
    line-height: 1.6;
  }
`;

const ActionButton = styled.button`
  background: linear-gradient(45deg, #10b981, #34d399);
  color: white;
  border: none;
  padding: 1rem 2.5rem;
  border-radius: 25px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1rem;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
  }
`;

const ThemeToggleButton = styled.button`
  background: ${(props) =>
    props.theme === "dark"
      ? "rgba(255, 255, 255, 0.1)"
      : "rgba(0, 0, 0, 0.05)"};
  border: 2px solid #667eea;
  color: #667eea;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);

  &:hover {
    background: #667eea;
    color: white;
    transform: translateY(-2px);
  }
`;

const Interviewee = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const session = useSelector((state) => state.session.currentSession);
  const [currentUser, setCurrentUser] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [interviewResults, setInterviewResults] = useState(null);
  const [theme, setTheme] = useState("light");
  const hasFinishedRef = useRef(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user || user.role !== "interviewee") {
      navigate("/login");
      return;
    }
    setCurrentUser(user);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  const handleResumeParsed = async (parsed) => {
    setIsLoading(true);
    setError("");

    try {
      setCandidate(parsed);
      const generatedQuestions = await generateQuestions(parsed);
      setQuestions(generatedQuestions);

      const sessionId = uuid();
      dispatch(
        startSession({
          id: sessionId,
          candidate: parsed,
          questions: generatedQuestions,
          currentQ: 0,
          answers: [],
          startTime: new Date().toISOString(),
          status: "in-progress",
          intervieweeId: currentUser.id,
        })
      );
    } catch (err) {
      setError("Failed to generate questions. Please try again.");
      console.error("Error generating questions:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = async (answer) => {
    if (!answer.trim() || isSubmitting || hasFinishedRef.current) return;

    setIsLoading(true);
    setError("");

    try {
      const currentQuestion = questions[currentQ];
      const evaluation = await evaluateAnswer(
        currentQuestion.text,
        answer,
        candidate
      );

      const answerObj = {
        id: uuid(),
        question: currentQuestion.text,
        questionLevel: currentQuestion.level,
        skill: currentQuestion.skill,
        answer,
        score: evaluation.score,
        feedback: evaluation.feedback,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements,
        timestamp: new Date().toISOString(),
      };

      const updatedAnswers = [...answers, answerObj];
      setAnswers(updatedAnswers);

      dispatch(
        updateSession({
          currentQ: currentQ + 1,
          answers: updatedAnswers,
        })
      );

      // Check if this was the last question
      if (currentQ >= questions.length - 1) {
        hasFinishedRef.current = true;
        await finishInterview(updatedAnswers);
      } else {
        setCurrentQ(currentQ + 1);
      }
    } catch (err) {
      setError("Failed to evaluate answer. Please try again.");
      console.error("Error evaluating answer:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const finishInterview = async (allAnswers) => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError("");

    try {
      const totalScore =
        allAnswers.reduce((sum, a) => sum + a.score, 0) / allAnswers.length;
      const summaryData = await generateFinalSummary(candidate, allAnswers);

      const candidateData = {
        id: uuid(),
        name: candidate.name || "Candidate",
        email: candidate.email || currentUser.email,
        skills: candidate.skills || [],
        experience: candidate.experience || "Not specified",
        education: candidate.education || "Not specified",
        answers: allAnswers,
        score: Math.round(totalScore),
        summary: summaryData.summary || "No summary available",
        evaluation: {
          recommendation: summaryData.recommendation || "Under Review",
          confidence: summaryData.confidence || "Medium",
          summary: summaryData.summary || "No evaluation summary available",
          strengths: summaryData.strengths || [],
          weaknesses: summaryData.improvements || [],
        },
        interviewDate: new Date().toISOString(),
        status: "Completed",
        duration: Math.round(
          (new Date() - new Date(session?.startTime || new Date())) / 1000 / 60
        ),
        intervieweeId: currentUser.id,
        intervieweeName: currentUser.name,
      };

      dispatch(addCandidate(candidateData));

      dispatch(endSession());
      setInterviewResults(candidateData);
    } catch (err) {
      setError("Failed to generate final summary. Please try again.");
      console.error("Error finishing interview:", err);
      hasFinishedRef.current = false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const restartInterview = () => {
    setCandidate(null);
    setQuestions([]);
    setCurrentQ(0);
    setAnswers([]);
    setInterviewResults(null);
    setError("");
    hasFinishedRef.current = false;
    setIsSubmitting(false);
  };

  if (!currentUser) {
    return <div>Loading...</div>;
  }

  const progress =
    questions.length > 0 ? ((currentQ + 1) / questions.length) * 100 : 0;
  const timeSpent = session
    ? Math.round((new Date() - new Date(session.startTime)) / 1000 / 60)
    : 0;
  const avgScore =
    answers.length > 0
      ? answers.reduce((sum, a) => sum + a.score, 0) / answers.length
      : 0;

  const isInterviewComplete = interviewResults || hasFinishedRef.current;
  const showCompletionScreen =
    interviewResults || (currentQ >= questions.length && questions.length > 0);

  // Calculate skill-based performance
  const skillPerformance = {};
  answers.forEach((answer) => {
    if (!skillPerformance[answer.skill]) {
      skillPerformance[answer.skill] = {
        totalScore: 0,
        count: 0,
      };
    }
    skillPerformance[answer.skill].totalScore += answer.score;
    skillPerformance[answer.skill].count += 1;
  });

  return (
    <Container theme={theme}>
      <Header theme={theme}>
        <UserInfo>
          <Avatar src={currentUser.avatar} alt={currentUser.name} />
          <UserDetails theme={theme}>
            <h3>{currentUser.name}</h3>
            <p>Interviewee Mode</p>
          </UserDetails>
        </UserInfo>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <ThemeToggleButton
            theme={theme}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </ThemeToggleButton>
          <LogoutButton onClick={handleLogout}>Logout</LogoutButton>
        </div>
      </Header>

      <MainContent>
        <InterviewPanel theme={theme}>
          {error && (
            <div
              style={{
                background: theme === "dark" ? "#7f1d1d" : "#fee2e2",
                color: theme === "dark" ? "#fca5a5" : "#dc2626",
                padding: "1rem",
                borderRadius: "10px",
                marginBottom: "1rem",
                textAlign: "center",
                border: "2px solid #ef4444",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {!candidate ? (
            <div>
              <h2
                style={{
                  textAlign: "center",
                  marginBottom: "2rem",
                  color: theme === "dark" ? "#ffffff" : "#1f2937",
                }}
              >
                Upload Your Resume to Begin
              </h2>
              <ResumeUpload onParsed={handleResumeParsed} theme={theme} />
            </div>
          ) : showCompletionScreen ? (
            <CompletionScreen>
              {isSubmitting ? (
                <div style={{ textAlign: "center", padding: "3rem" }}>
                  <div
                    style={{
                      width: "80px",
                      height: "80px",
                      border: `4px solid ${
                        theme === "dark" ? "#4b5563" : "#e5e7eb"
                      }`,
                      borderTop: "4px solid #10b981",
                      borderRadius: "50%",
                      margin: "0 auto 2rem",
                      animation: "spin 1s linear infinite",
                    }}
                  />
                  <h3
                    style={{
                      color: theme === "dark" ? "#ffffff" : "#1f2937",
                      marginBottom: "1rem",
                    }}
                  >
                    Generating Final Evaluation...
                  </h3>
                  <p
                    style={{ color: theme === "dark" ? "#d1d5db" : "#6b7280" }}
                  >
                    This may take a few moments. Please don't close this page.
                  </p>
                </div>
              ) : (
                <>
                  <CelebrationSection>
                    <CelebrationIcon>🎉</CelebrationIcon>
                    <h2>Interview Completed Successfully!</h2>
                    <p>
                      Thank you for taking the time to complete this interview.
                    </p>
                  </CelebrationSection>

                  <SummaryContainer theme={theme}>
                    <SectionTitle theme={theme}>
                      📊 Interview Summary
                    </SectionTitle>

                    <StatsGrid>
                      <StatItem
                        background={theme === "dark" ? "#064e3b" : "#f0fdf4"}
                        borderColor="#10b981"
                        color="#10b981"
                        theme={theme}
                      >
                        <div className="value">
                          {interviewResults?.answers?.length || answers.length}
                        </div>
                        <div className="label">Total Questions</div>
                      </StatItem>
                      <StatItem
                        background={theme === "dark" ? "#78350f" : "#fffbeb"}
                        borderColor="#f59e0b"
                        color="#f59e0b"
                        theme={theme}
                      >
                        <div className="value">
                          {interviewResults?.duration || timeSpent}m
                        </div>
                        <div className="label">Time Spent</div>
                      </StatItem>
                      <StatItem
                        background={theme === "dark" ? "#0c4a6e" : "#f0f9ff"}
                        borderColor="#0ea5e9"
                        color="#0ea5e9"
                        theme={theme}
                      >
                        <div className="value">
                          {Math.round(interviewResults?.score || avgScore)}%
                        </div>
                        <div className="label">Overall Score</div>
                      </StatItem>
                      <StatItem
                        background={theme === "dark" ? "#5b21b6" : "#faf5ff"}
                        borderColor="#8b5cf6"
                        color="#8b5cf6"
                        theme={theme}
                      >
                        <div className="value">
                          {candidate?.skills?.length || 0}
                        </div>
                        <div className="label">Skills Assessed</div>
                      </StatItem>
                    </StatsGrid>

                    {/* Skill Performance */}
                    {Object.keys(skillPerformance).length > 0 && (
                      <>
                        <SectionTitle theme={theme}>
                          🎯 Skill Performance
                        </SectionTitle>
                        {Object.entries(skillPerformance).map(
                          ([skill, data]) => {
                            const avgSkillScore = data.totalScore / data.count;
                            return (
                              <SkillProgress key={skill}>
                                <ProgressLabel theme={theme}>
                                  <span>{skill}</span>
                                  <span
                                    style={{
                                      color:
                                        avgSkillScore >= 8
                                          ? "#10b981"
                                          : avgSkillScore >= 6
                                          ? "#f59e0b"
                                          : "#ef4444",
                                      fontWeight: "bold",
                                    }}
                                  >
                                    {avgSkillScore.toFixed(1)}/10
                                  </span>
                                </ProgressLabel>
                                <ProgressBarSmall theme={theme}>
                                  <ProgressFillSmall
                                    $score={avgSkillScore}
                                    $progress={avgSkillScore * 10}
                                  />
                                </ProgressBarSmall>
                              </SkillProgress>
                            );
                          }
                        )}
                      </>
                    )}

                    <SectionTitle theme={theme}>
                      📝 Question-wise Performance
                    </SectionTitle>
                    {(interviewResults?.answers || answers).map(
                      (answer, index) => (
                        <QuestionSummary
                          key={answer.id}
                          score={answer.score}
                          theme={theme}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              marginBottom: "1rem",
                            }}
                          >
                            <h4
                              style={{
                                margin: 0,
                                color: theme === "dark" ? "#ffffff" : "#1f2937",
                                flex: 1,
                                fontSize: "1.1rem",
                              }}
                            >
                              Q{index + 1}: {answer.question}
                            </h4>
                            <ScoreBadge score={answer.score}>
                              {answer.score}/10
                            </ScoreBadge>
                          </div>

                          <div style={{ marginBottom: "1rem" }}>
                            <strong
                              style={{
                                color: theme === "dark" ? "#d1d5db" : "#374151",
                              }}
                            >
                              Your Answer:
                            </strong>
                            <p
                              style={{
                                color: theme === "dark" ? "#9ca3af" : "#6b7280",
                                margin: "0.5rem 0",
                                lineHeight: "1.6",
                                background:
                                  theme === "dark" ? "#4b5563" : "#f8fafc",
                                padding: "1rem",
                                borderRadius: "8px",
                              }}
                            >
                              {answer.answer}
                            </p>
                          </div>

                          <div style={{ marginBottom: "1rem" }}>
                            <strong
                              style={{
                                color: theme === "dark" ? "#d1d5db" : "#374151",
                              }}
                            >
                              AI Feedback:
                            </strong>
                            <p
                              style={{
                                color: theme === "dark" ? "#9ca3af" : "#6b7280",
                                margin: "0.5rem 0",
                                lineHeight: "1.6",
                              }}
                            >
                              {answer.feedback}
                            </p>
                          </div>

                          {answer.strengths && answer.strengths.length > 0 && (
                            <div style={{ marginBottom: "1rem" }}>
                              <strong style={{ color: "#10b981" }}>
                                ✅ Strengths:
                              </strong>
                              <div style={{ marginTop: "0.5rem" }}>
                                {answer.strengths.map((strength, i) => (
                                  <span
                                    key={i}
                                    style={{
                                      background:
                                        theme === "dark"
                                          ? "#065f46"
                                          : "#d1fae5",
                                      color:
                                        theme === "dark"
                                          ? "#a7f3d0"
                                          : "#065f46",
                                      padding: "0.5rem 1rem",
                                      borderRadius: "12px",
                                      fontSize: "0.9rem",
                                      marginRight: "0.5rem",
                                      marginBottom: "0.5rem",
                                      display: "inline-block",
                                      fontWeight: "500",
                                    }}
                                  >
                                    ✓ {strength}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {answer.improvements &&
                            answer.improvements.length > 0 && (
                              <div>
                                <strong style={{ color: "#ef4444" }}>
                                  💡 Areas for Improvement:
                                </strong>
                                <div style={{ marginTop: "0.5rem" }}>
                                  {answer.improvements.map((improvement, i) => (
                                    <span
                                      key={i}
                                      style={{
                                        background:
                                          theme === "dark"
                                            ? "#7f1d1d"
                                            : "#fee2e2",
                                        color:
                                          theme === "dark"
                                            ? "#fca5a5"
                                            : "#991b1b",
                                        padding: "0.5rem 1rem",
                                        borderRadius: "12px",
                                        fontSize: "0.9rem",
                                        marginRight: "0.5rem",
                                        marginBottom: "0.5rem",
                                        display: "inline-block",
                                        fontWeight: "500",
                                      }}
                                    >
                                      ⚡ {improvement}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                        </QuestionSummary>
                      )
                    )}
                  </SummaryContainer>

                  <ThankYouSection>
                    <h3>Thank You for Completing the Interview! 🎊</h3>
                    <p>
                      Our recruitment team will carefully review your
                      performance and contact you shortly regarding the next
                      steps in the hiring process. We appreciate your time and
                      effort in completing this assessment.
                    </p>
                    <p style={{ fontSize: "1rem", opacity: 0.8 }}>
                      You will be notified via email at{" "}
                      <strong>{currentUser?.email}</strong> within 3-5 business
                      days.
                    </p>
                    <p
                      style={{
                        fontSize: "0.9rem",
                        opacity: 0.7,
                        marginTop: "1rem",
                      }}
                    >
                      For any queries, please contact our HR team at
                      hr@company.com
                    </p>
                  </ThankYouSection>

                  <div style={{ textAlign: "center", marginTop: "2rem" }}>
                    <ActionButton onClick={restartInterview}>
                      Start New Interview
                    </ActionButton>
                  </div>
                </>
              )}
            </CompletionScreen>
          ) : (
            <div>
              <ProgressContainer>
                <ProgressInfo theme={theme}>
                  <span>
                    Question {currentQ + 1} of {questions.length}
                  </span>
                  <span>Time: {timeSpent}m</span>
                </ProgressInfo>
                <ProgressBar>
                  <ProgressFill $progress={progress} />
                </ProgressBar>
              </ProgressContainer>

              {isLoading ? (
                <div style={{ textAlign: "center", padding: "3rem" }}>
                  <div
                    style={{
                      width: "60px",
                      height: "60px",
                      border: `4px solid ${
                        theme === "dark" ? "#4b5563" : "#e5e7eb"
                      }`,
                      borderTop: "4px solid #667eea",
                      borderRadius: "50%",
                      margin: "0 auto 1rem",
                      animation: "spin 1s linear infinite",
                    }}
                  />
                  <h3
                    style={{ color: theme === "dark" ? "#ffffff" : "#1f2937" }}
                  >
                    Analyzing your answer...
                  </h3>
                  <p
                    style={{ color: theme === "dark" ? "#d1d5db" : "#6b7280" }}
                  >
                    Our AI is evaluating your response
                  </p>
                </div>
              ) : currentQ < questions.length ? (
                <ChatQuestion
                  question={questions[currentQ]}
                  onAnswer={handleAnswer}
                  timer={questions[currentQ].timer}
                  current={currentQ + 1}
                  total={questions.length}
                  key={currentQ}
                  disabled={isSubmitting || hasFinishedRef.current}
                  theme={theme}
                />
              ) : null}
            </div>
          )}
        </InterviewPanel>

        <SidePanel theme={theme}>
          <h3
            style={{
              marginBottom: "1.5rem",
              color: theme === "dark" ? "#ffffff" : "#1f2937",
              textAlign: "center",
            }}
          >
            Interview Progress
          </h3>

          {candidate && !showCompletionScreen && (
            <>
              <StatsCard $color="#667eea">
                <div className="value">{Math.round(progress)}%</div>
                <div className="label">Completion</div>
              </StatsCard>

              <StatsCard $color="#f59e0b">
                <div className="value">{timeSpent}m</div>
                <div className="label">Time Elapsed</div>
              </StatsCard>

              <StatsCard $color="#10b981">
                <div className="value">{answers.length}</div>
                <div className="label">Questions Answered</div>
              </StatsCard>

              {answers.length > 0 && (
                <StatsCard $color="#8b5cf6">
                  <div className="value">{Math.round(avgScore)}/10</div>
                  <div className="label">Average Score</div>
                </StatsCard>
              )}

              <div style={{ marginTop: "2rem" }}>
                <h4
                  style={{
                    marginBottom: "1rem",
                    color: theme === "dark" ? "#ffffff" : "#1f2937",
                  }}
                >
                  Recent Feedback
                </h4>
                {answers
                  .slice(-3)
                  .reverse()
                  .map((answer, index) => (
                    <div
                      key={answer.id}
                      style={{
                        background: theme === "dark" ? "#374151" : "#f8fafc",
                        padding: "1rem",
                        borderRadius: "10px",
                        marginBottom: "0.5rem",
                        borderLeft: `4px solid ${
                          answer.score >= 8
                            ? "#10b981"
                            : answer.score >= 6
                            ? "#f59e0b"
                            : "#ef4444"
                        }`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "0.5rem",
                        }}
                      >
                        <strong
                          style={{
                            fontSize: "0.9rem",
                            color: theme === "dark" ? "#d1d5db" : "#374151",
                          }}
                        >
                          Q{answers.length - index}:{" "}
                          {answer.question.substring(0, 30)}...
                        </strong>
                        <span
                          style={{
                            color:
                              answer.score >= 8
                                ? "#10b981"
                                : answer.score >= 6
                                ? "#f59e0b"
                                : "#ef4444",
                            fontWeight: "bold",
                          }}
                        >
                          {answer.score}/10
                        </span>
                      </div>
                      <p
                        style={{
                          fontSize: "0.8rem",
                          color: theme === "dark" ? "#9ca3af" : "#6b7280",
                          margin: 0,
                        }}
                      >
                        {answer.feedback.substring(0, 60)}...
                      </p>
                    </div>
                  ))}
              </div>
            </>
          )}

          {showCompletionScreen && !isSubmitting && (
            <div>
              <h4
                style={{
                  marginBottom: "1rem",
                  color: theme === "dark" ? "#ffffff" : "#1f2937",
                  textAlign: "center",
                }}
              >
                Interview Summary
              </h4>
              <div
                style={{
                  background: "linear-gradient(135deg, #10b981, #34d399)",
                  color: "white",
                  padding: "1.5rem",
                  borderRadius: "15px",
                  textAlign: "center",
                  marginBottom: "1.5rem",
                }}
              >
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    background: "rgba(255,255,255,0.2)",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 1rem",
                    fontSize: "1.5rem",
                  }}
                >
                  ✓
                </div>
                <h5 style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem" }}>
                  Completed
                </h5>
                <p style={{ margin: 0, opacity: 0.9, fontSize: "0.9rem" }}>
                  {new Date().toLocaleDateString()} at{" "}
                  {new Date().toLocaleTimeString()}
                </p>
              </div>

              <div
                style={{
                  background: theme === "dark" ? "#374151" : "#f8fafc",
                  padding: "1.5rem",
                  borderRadius: "15px",
                  marginBottom: "1.5rem",
                }}
              >
                <div style={{ display: "grid", gap: "1rem" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        color: theme === "dark" ? "#d1d5db" : "#374151",
                        fontWeight: "600",
                      }}
                    >
                      Final Score:
                    </span>
                    <strong
                      style={{
                        color: "#10b981",
                        fontSize: "1.2rem",
                        background: theme === "dark" ? "#064e3b" : "#f0fdf4",
                        padding: "0.3rem 0.8rem",
                        borderRadius: "15px",
                      }}
                    >
                      {Math.round(interviewResults?.score || avgScore)}%
                    </strong>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span
                      style={{
                        color: theme === "dark" ? "#d1d5db" : "#374151",
                      }}
                    >
                      Questions:
                    </span>
                    <span
                      style={{
                        color: theme === "dark" ? "#d1d5db" : "#6b7280",
                        fontWeight: "600",
                      }}
                    >
                      {answers.length}
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span
                      style={{
                        color: theme === "dark" ? "#d1d5db" : "#374151",
                      }}
                    >
                      Duration:
                    </span>
                    <span
                      style={{
                        color: theme === "dark" ? "#d1d5db" : "#6b7280",
                        fontWeight: "600",
                      }}
                    >
                      {interviewResults?.duration || timeSpent} minutes
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: "1.5rem" }}>
                <h5
                  style={{
                    marginBottom: "1rem",
                    color: theme === "dark" ? "#ffffff" : "#1f2937",
                    textAlign: "center",
                  }}
                >
                  Skill Performance
                </h5>
                {Object.entries(skillPerformance).map(([skill, data]) => {
                  const avgSkillScore = data.totalScore / data.count;
                  return (
                    <div key={skill} style={{ marginBottom: "1rem" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "0.5rem",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.9rem",
                            color: theme === "dark" ? "#d1d5db" : "#374151",
                            fontWeight: "500",
                          }}
                        >
                          {skill}
                        </span>
                        <span
                          style={{
                            fontSize: "0.9rem",
                            fontWeight: "bold",
                            color:
                              avgSkillScore >= 8
                                ? "#10b981"
                                : avgSkillScore >= 6
                                ? "#f59e0b"
                                : "#ef4444",
                          }}
                        >
                          {avgSkillScore.toFixed(1)}/10
                        </span>
                      </div>
                      <div
                        style={{
                          background: theme === "dark" ? "#4b5563" : "#e5e7eb",
                          borderRadius: "10px",
                          height: "6px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            background:
                              avgSkillScore >= 8
                                ? "#10b981"
                                : avgSkillScore >= 6
                                ? "#f59e0b"
                                : "#ef4444",
                            height: "100%",
                            width: `${avgSkillScore * 10}%`,
                            borderRadius: "10px",
                            transition: "width 0.5s ease",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </SidePanel>
      </MainContent>
    </Container>
  );
};

export default Interviewee;
