// components/ChatQuestion.js
import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';

const progressAnimation = keyframes`
  from { width: 100%; }
  to { width: 0%; }
`;

const TimerBar = styled.div`
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  animation: ${progressAnimation} ${props => props.$timer}s linear;
  border-radius: 2px;
`;

const QuestionCard = styled.div`
  background: white;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
  margin: 1rem 0;
  transition: all 0.3s ease;
`;

const DifficultyBadge = styled.span`
  background: ${props => {
    switch (props.$level) {
      case 'Easy': return '#10b981';
      case 'Medium': return '#f59e0b';
      case 'Hard': return '#ef4444';
      default: return '#6b7280';
    }
  }};
  color: white;
  padding: 0.3rem 1rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: bold;
`;

const ChatQuestion = ({ question, onAnswer, timer, current, total }) => {
  const [answer, setAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(timer);
  const textareaRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          handleSubmit();
          clearInterval(interval);
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [answer]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [question]);

  const handleSubmit = () => {
    if (answer.trim()) {
      onAnswer(answer);
      setAnswer('');
    }
  };

  return (
    <QuestionCard className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <DifficultyBadge $level={question.level}>{question.level}</DifficultyBadge>
          <span style={{ marginLeft: '1rem', color: '#6b7280' }}>
            Question {current} of {total}
          </span>
        </div>
        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: timeLeft < 10 ? '#ef4444' : '#1f2937' }}>
          {timeLeft}s
        </div>
      </div>
      
      <TimerBar $timer={timer} />
      
      <h3 style={{ margin: '1.5rem 0', color: '#1f2937', lineHeight: '1.6' }}>
        {question.text}
      </h3>
      
      <div style={{ position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Type your answer here..."
          style={{
            width: '100%',
            minHeight: '120px',
            padding: '1rem',
            border: '2px solid #e5e7eb',
            borderRadius: '10px',
            fontSize: '1rem',
            resize: 'vertical',
            transition: 'border-color 0.3s ease'
          }}
          onKeyPress={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
              handleSubmit();
            }
          }}
        />
        <div style={{ 
          position: 'absolute', 
          bottom: '10px', 
          right: '10px', 
          color: '#9ca3af',
          fontSize: '0.8rem'
        }}>
          Ctrl + Enter to submit
        </div>
      </div>
      
      <button
        onClick={handleSubmit}
        disabled={!answer.trim()}
        style={{
          background: 'linear-gradient(45deg, #667eea, #764ba2)',
          color: 'white',
          border: 'none',
          padding: '12px 30px',
          borderRadius: '25px',
          marginTop: '1rem',
          cursor: answer.trim() ? 'pointer' : 'not-allowed',
          opacity: answer.trim() ? 1 : 0.6,
          transition: 'all 0.3s ease'
        }}
      >
        Submit Answer
      </button>
    </QuestionCard>
  );
};

export default ChatQuestion;