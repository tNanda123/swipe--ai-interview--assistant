// components/CandidateCard.js
import React from 'react';
import styled, { keyframes } from 'styled-components';

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.02); }
  100% { transform: scale(1); }
`;

const Card = styled.div`
  background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
  border-radius: 15px;
  padding: 1.5rem;
  margin: 1rem 0;
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 4px solid ${props => {
    if (props.score >= 80) return '#10b981';
    if (props.score >= 60) return '#f59e0b';
    return '#ef4444';
  }};
  box-shadow: 0 5px 15px rgba(0,0,0,0.08);
  
  &:hover {
    animation: ${pulse} 0.6s ease;
    box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  }
`;

const ScoreBadge = styled.div`
  background: ${props => {
    if (props.score >= 80) return 'linear-gradient(45deg, #10b981, #34d399)';
    if (props.score >= 60) return 'linear-gradient(45deg, #f59e0b, #fbbf24)';
    return 'linear-gradient(45deg, #ef4444, #f87171)';
  }};
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
  display: inline-block;
`;

const CandidateCard = ({ candidate, onClick }) => (
  <Card onClick={() => onClick(candidate)} score={candidate.score} className="slide-up">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <h3 style={{ margin: 0, color: '#1f2937' }}>{candidate.name}</h3>
      <ScoreBadge score={candidate.score}>{candidate.score}%</ScoreBadge>
    </div>
    <p style={{ color: '#6b7280', margin: '0.5rem 0' }}>{candidate.email}</p>
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
      {candidate.skills?.slice(0, 3).map((skill, index) => (
        <span key={index} style={{
          background: '#e5e7eb',
          padding: '0.2rem 0.6rem',
          borderRadius: '12px',
          fontSize: '0.8rem',
          color: '#4b5563'
        }}>
          {skill}
        </span>
      ))}
    </div>
  </Card>
);

export default CandidateCard;