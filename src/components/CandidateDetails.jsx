// components/CandidateDetails.jsx
import React, { useState } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  max-height: 80vh;
  overflow-y: auto;
`;

const Header = styled.div`
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 2rem;
  border-radius: 15px;
  margin-bottom: 2rem;
`;

const ScoreBadge = styled.div`
  background: ${props => {
    if (props.score >= 80) return 'linear-gradient(45deg, #10b981, #34d399)';
    if (props.score >= 60) return 'linear-gradient(45deg, #f59e0b, #fbbf24)';
    return 'linear-gradient(45deg, #ef4444, #f87171)';
  }};
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: bold;
  display: inline-block;
  margin-top: 0.5rem;
`;

const TabContainer = styled.div`
  display: flex;
  border-bottom: 2px solid #e5e7eb;
  margin-bottom: 1.5rem;
`;

const Tab = styled.button`
  padding: 1rem 1.5rem;
  background: none;
  border: none;
  border-bottom: 3px solid ${props => props.active ? '#667eea' : 'transparent'};
  color: ${props => props.active ? '#667eea' : '#6b7280'};
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    color: #667eea;
  }
`;

const AnswerCard = styled.div`
  background: #f8fafc;
  border-radius: 10px;
  padding: 1.5rem;
  margin-bottom: 1rem;
  border-left: 4px solid ${props => {
    if (props.score >= 8) return '#10b981';
    if (props.score >= 6) return '#f59e0b';
    return '#ef4444';
  }};
`;

const SkillTag = styled.span`
  background: #e5e7eb;
  color: #374151;
  padding: 0.3rem 0.8rem;
  border-radius: 15px;
  font-size: 0.8rem;
  margin-right: 0.5rem;
  margin-bottom: 0.5rem;
  display: inline-block;
`;

const CandidateDetails = ({ candidate }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const getRecommendationColor = (recommendation) => {
    switch (recommendation) {
      case 'Strong Hire': return '#10b981';
      case 'Hire': return '#34d399';
      case 'No Hire': return '#f59e0b';
      case 'Strong No Hire': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <Container>
      <Header>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ margin: 0, marginBottom: '0.5rem' }}>{candidate.name}</h2>
            <p style={{ margin: 0, opacity: 0.9 }}>{candidate.email}</p>
            <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>{candidate.phone}</p>
          </div>
          <ScoreBadge score={candidate.score}>
            Overall Score: {candidate.score}%
          </ScoreBadge>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          <div>
            <strong>Experience:</strong> {candidate.experience}
          </div>
          <div>
            <strong>Education:</strong> {candidate.education}
          </div>
          <div>
            <strong>Interview Date:</strong> {new Date(candidate.interviewDate).toLocaleDateString()}
          </div>
          <div>
            <strong>Duration:</strong> {candidate.duration} minutes
          </div>
        </div>
      </Header>

      <TabContainer>
        <Tab 
          active={activeTab === 'overview'} 
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </Tab>
        <Tab 
          active={activeTab === 'answers'} 
          onClick={() => setActiveTab('answers')}
        >
          Q&A ({candidate.answers?.length || 0})
        </Tab>
        <Tab 
          active={activeTab === 'skills'} 
          onClick={() => setActiveTab('skills')}
        >
          Skills
        </Tab>
        <Tab 
          active={activeTab === 'evaluation'} 
          onClick={() => setActiveTab('evaluation')}
        >
          Evaluation
        </Tab>
      </TabContainer>

      {activeTab === 'overview' && (
        <div>
          <h3 style={{ color: '#1f2937', marginBottom: '1rem' }}>Professional Summary</h3>
          <p style={{ color: '#6b7280', lineHeight: '1.6', marginBottom: '2rem' }}>
            {candidate.summary}
          </p>

          <div style={{ 
            background: candidate.evaluation?.recommendation === 'Strong Hire' ? '#f0fdf4' : 
                       candidate.evaluation?.recommendation === 'Hire' ? '#fffbeb' : 
                       candidate.evaluation?.recommendation === 'No Hire' ? '#fef2f2' : '#f8fafc',
            padding: '1.5rem',
            borderRadius: '10px',
            border: `2px solid ${getRecommendationColor(candidate.evaluation?.recommendation)}`
          }}>
            <h4 style={{ margin: '0 0 1rem 0', color: '#1f2937' }}>AI Recommendation</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <strong style={{ 
                color: getRecommendationColor(candidate.evaluation?.recommendation),
                fontSize: '1.2rem'
              }}>
                {candidate.evaluation?.recommendation || 'Under Review'}
              </strong>
              <span style={{ 
                background: getRecommendationColor(candidate.evaluation?.recommendation),
                color: 'white',
                padding: '0.3rem 0.8rem',
                borderRadius: '15px',
                fontSize: '0.8rem',
                fontWeight: 'bold'
              }}>
                Confidence: {candidate.evaluation?.confidence || 'Medium'}
              </span>
            </div>
            {candidate.evaluation?.summary && (
              <p style={{ margin: '1rem 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
                {candidate.evaluation.summary}
              </p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'answers' && (
        <div>
          <h3 style={{ color: '#1f2937', marginBottom: '1rem' }}>Interview Responses</h3>
          {candidate.answers?.map((answer, index) => (
            <AnswerCard key={answer.id} score={answer.score}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <h4 style={{ margin: 0, color: '#1f2937', flex: 1 }}>
                  Q{index + 1}: {answer.question}
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem' }}>
                  <span style={{
                    background: answer.score >= 8 ? '#10b981' : 
                               answer.score >= 6 ? '#f59e0b' : '#ef4444',
                    color: 'white',
                    padding: '0.3rem 0.8rem',
                    borderRadius: '15px',
                    fontSize: '0.8rem',
                    fontWeight: 'bold'
                  }}>
                    {answer.score}/10
                  </span>
                  <span style={{
                    background: '#e5e7eb',
                    color: '#374151',
                    padding: '0.3rem 0.8rem',
                    borderRadius: '15px',
                    fontSize: '0.8rem'
                  }}>
                    {answer.questionLevel}
                  </span>
                </div>
              </div>
              
              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#374151' }}>Answer:</strong>
                <p style={{ color: '#6b7280', margin: '0.5rem 0', lineHeight: '1.5' }}>
                  {answer.answer}
                </p>
              </div>
              
              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#374151' }}>Feedback:</strong>
                <p style={{ color: '#6b7280', margin: '0.5rem 0', lineHeight: '1.5' }}>
                  {answer.feedback}
                </p>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {answer.strengths?.length > 0 && (
                  <div>
                    <strong style={{ color: '#10b981', fontSize: '0.9rem' }}>Strengths:</strong>
                    <div style={{ marginTop: '0.3rem' }}>
                      {answer.strengths.map((strength, i) => (
                        <span key={i} style={{
                          background: '#d1fae5',
                          color: '#065f46',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          marginRight: '0.5rem',
                          display: 'inline-block',
                          marginBottom: '0.3rem'
                        }}>
                          ✓ {strength}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {answer.improvements?.length > 0 && (
                  <div>
                    <strong style={{ color: '#ef4444', fontSize: '0.9rem' }}>Improvements:</strong>
                    <div style={{ marginTop: '0.3rem' }}>
                      {answer.improvements.map((improvement, i) => (
                        <span key={i} style={{
                          background: '#fee2e2',
                          color: '#991b1b',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          marginRight: '0.5rem',
                          display: 'inline-block',
                          marginBottom: '0.3rem'
                        }}>
                          ⚡ {improvement}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </AnswerCard>
          ))}
        </div>
      )}

      {activeTab === 'skills' && (
        <div>
          <h3 style={{ color: '#1f2937', marginBottom: '1rem' }}>Technical Skills</h3>
          <div style={{ marginBottom: '2rem' }}>
            {candidate.skills?.map((skill, index) => (
              <SkillTag key={index}>{skill}</SkillTag>
            ))}
          </div>
          
          <h4 style={{ color: '#1f2937', marginBottom: '1rem' }}>Skill Performance</h4>
          {candidate.answers && (
            <div>
              {Array.from(new Set(candidate.answers.map(a => a.skill))).map(skill => {
                const skillAnswers = candidate.answers.filter(a => a.skill === skill);
                const avgScore = skillAnswers.reduce((sum, a) => sum + a.score, 0) / skillAnswers.length;
                
                return (
                  <div key={skill} style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: '600', color: '#374151' }}>{skill}</span>
                      <span style={{ 
                        color: avgScore >= 8 ? '#10b981' : 
                               avgScore >= 6 ? '#f59e0b' : '#ef4444',
                        fontWeight: 'bold'
                      }}>
                        {avgScore.toFixed(1)}/10
                      </span>
                    </div>
                    <div style={{
                      background: '#e5e7eb',
                      borderRadius: '10px',
                      height: '8px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        background: avgScore >= 8 ? '#10b981' : 
                                   avgScore >= 6 ? '#f59e0b' : '#ef4444',
                        height: '100%',
                        width: `${avgScore * 10}%`,
                        borderRadius: '10px',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'evaluation' && candidate.evaluation && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div>
              <h4 style={{ color: '#1f2937', marginBottom: '1rem' }}>Key Strengths</h4>
              <div style={{ background: '#f0fdf4', padding: '1rem', borderRadius: '10px' }}>
                {candidate.evaluation.strengths?.map((strength, index) => (
                  <div key={index} style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    marginBottom: '0.5rem',
                    color: '#065f46'
                  }}>
                    <span>✓</span>
                    <span>{strength}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 style={{ color: '#1f2937', marginBottom: '1rem' }}>Areas for Improvement</h4>
              <div style={{ background: '#fffbeb', padding: '1rem', borderRadius: '10px' }}>
                {candidate.evaluation.weaknesses?.map((weakness, index) => (
                  <div key={index} style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    marginBottom: '0.5rem',
                    color: '#92400e'
                  }}>
                    <span>⚡</span>
                    <span>{weakness}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div>
            <h4 style={{ color: '#1f2937', marginBottom: '1rem' }}>Detailed Assessment</h4>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '10px' }}>
              <p style={{ color: '#6b7280', lineHeight: '1.6', margin: 0 }}>
                {candidate.evaluation.summary}
              </p>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
};

export default CandidateDetails;