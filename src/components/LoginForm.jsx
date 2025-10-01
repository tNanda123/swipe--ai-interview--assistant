// components/LoginForm.jsx
import React, { useState } from 'react';
import styled, { keyframes } from 'styled-components';

const float = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  33% { transform: translateY(-10px) rotate(3deg); }
  66% { transform: translateY(5px) rotate(-3deg); }
`;

const gradientShift = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const particleFloat = keyframes`
  0%, 100% { 
    transform: translate(0, 0) scale(1);
    opacity: 0;
  }
  10%, 90% { 
    opacity: 1;
  }
  50% { 
    transform: translate(var(--tx, 100px), var(--ty, -100px)) scale(1.2);
  }
`;

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  background: linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab);
  background-size: 400% 400%;
  animation: ${gradientShift} 15s ease infinite;
  position: relative;
  overflow: hidden;

  @media (max-width: 900px) {
    flex-direction: column;
  }
`;

const Particle = styled.div`
  position: absolute;
  width: ${props => props.size || 4}px;
  height: ${props => props.size || 4}px;
  background: ${props => props.color || 'rgba(255,255,255,0.6)'};
  border-radius: 50%;
  animation: ${particleFloat} 8s infinite ease-in-out;
  animation-delay: ${props => props.delay || 0}s;
  --tx: ${props => props.tx || '100px'};
  --ty: ${props => props.ty || '-100px'};
`;

const LeftPanel = styled.div`
  flex: 1;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(25px);
  padding: 3rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: white;
  position: relative;
  border-right: 1px solid rgba(255, 255, 255, 0.1);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%);
    pointer-events: none;
  }

  h1 {
    font-size: 4rem;
    margin-bottom: 1.5rem;
    font-weight: 800;
    background: linear-gradient(135deg, #fff 0%, #a5b4fc 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    position: relative;
    z-index: 2;
  }

  p {
    font-size: 1.3rem;
    opacity: 0.9;
    line-height: 1.7;
    margin-bottom: 2rem;
    position: relative;
    z-index: 2;
  }

  @media (max-width: 768px) {
    padding: 2rem;
    h1 {
      font-size: 3rem;
    }
    p {
      font-size: 1.1rem;
    }
  }

  @media (max-width: 480px) {
    padding: 1.5rem;
    h1 {
      font-size: 2.5rem;
    }
    p {
      font-size: 1rem;
    }
  }
`;

const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-top: 2rem;
  position: relative;
  z-index: 2;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FeatureCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  animation: ${float} 6s ease-in-out infinite;
  animation-delay: ${props => props.delay || 0}s;

  &:hover {
    transform: translateY(-5px);
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.3);
  }

  h3 {
    font-size: 1.2rem;
    margin-bottom: 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  p {
    font-size: 0.9rem;
    margin: 0;
    opacity: 0.8;
  }
`;

const FormContainer = styled.div`
  width: 450px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  padding: 3rem 2.5rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  border-left: 1px solid rgba(255, 255, 255, 0.2);

  @media (max-width: 1024px) {
    width: 100%;
    max-width: 500px;
    margin: 0 auto;
    border-radius: 0;
  }

  @media (max-width: 480px) {
    padding: 2rem 1.5rem;
  }
`;

const Form = styled.form`
  width: 100%;
`;

const RoleSelector = styled.div`
  display: flex;
  background: rgba(99, 102, 241, 0.1);
  border-radius: 16px;
  padding: 6px;
  margin-bottom: 2.5rem;
  border: 1px solid rgba(99, 102, 241, 0.2);
`;

const RoleButton = styled.button`
  flex: 1;
  padding: 1rem 1.5rem;
  border: none;
  background: ${props => props.$active ? 
    'linear-gradient(135deg, #667eea, #764ba2)' : 'transparent'};
  color: ${props => props.$active ? 'white' : '#6b7280'};
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &:hover {
    color: ${props => props.$active ? 'white' : '#667eea'};
    transform: translateY(-2px);
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    transition: left 0.5s;
  }

  &:hover::before {
    left: 100%;
  }
`;

const InputGroup = styled.div`
  position: relative;
  margin-bottom: 1.5rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 1.2rem 1rem 1.2rem 3rem;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: white;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    transform: translateY(-2px);
  }

  &::placeholder {
    color: #9ca3af;
  }

  @media (max-width: 480px) {
    padding: 1rem 1rem 1rem 2.5rem;
    font-size: 0.9rem;
  }
`;

const InputIcon = styled.div`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #6b7280;
  font-size: 1.2rem;
`;

const SubmitButton = styled.button`
  width: 100%;
  padding: 1.2rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 
      0 15px 30px rgba(102, 126, 234, 0.4),
      0 0 0 1px rgba(102, 126, 234, 0.1);
  }

  &:active {
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
  }

  @media (max-width: 480px) {
    padding: 1rem;
    font-size: 1rem;
  }
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const LoginForm = ({ onLogin, onRoleSelect }) => {
  const [activeRole, setActiveRole] = useState('interviewee');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const userData = {
        id: Math.random().toString(36).substr(2, 9),
        email: formData.email,
        name: formData.name || 'User',
        role: activeRole,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || formData.email)}&background=667eea&color=fff`
      };
      
      localStorage.setItem('currentUser', JSON.stringify(userData));
      onLogin(userData);
      onRoleSelect(activeRole);
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Generate floating particles
  const particles = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    size: Math.random() * 6 + 2,
    color: `rgba(255,255,255,${Math.random() * 0.6 + 0.2})`,
    delay: Math.random() * 8,
    tx: `${Math.random() * 200 - 100}px`,
    ty: `${Math.random() * 200 - 100}px`
  }));

  return (
    <Container>
      {/* Floating Particles */}
      {particles.map(particle => (
        <Particle
          key={particle.id}
          size={particle.size}
          color={particle.color}
          delay={particle.delay}
          tx={particle.tx}
          ty={particle.ty}
        />
      ))}
      
      <LeftPanel>
        <h1>AI-Powered Interview</h1>
        <p> 
          "Hire with precision, not guesswork. AI-powered interviews that analyze skills and fit in real-time, delivering better candidates faster."
        </p>
        
        <FeatureGrid>
          <FeatureCard delay="0s">
            <h3>🧠 Neural Analysis</h3>
            <p>Advanced AI that understands context and emotional intelligence</p>
          </FeatureCard>
          <FeatureCard delay="2s">
            <h3>🎯 Behavioral Insights</h3>
            <p>Track micro-expressions and speech patterns in real-time</p>
          </FeatureCard>
          <FeatureCard delay="4s">
            <h3>📊 Predictive Analytics</h3>
            <p>AI-powered success prediction based on 100+ data points</p>
          </FeatureCard>
          <FeatureCard delay="6s">
            <h3>⚡ Adaptive Questions</h3>
            <p>Dynamic interview paths based on your responses</p>
          </FeatureCard>
        </FeatureGrid>
      </LeftPanel>
      
      <FormContainer>
        <Form onSubmit={handleSubmit}>
          <h2 style={{ 
            textAlign: 'center', 
            marginBottom: '2.5rem', 
            color: '#1f2937',
            fontSize: '2rem',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            {activeRole === 'interviewee' ? 'Begin Your Journey' : 'Access Neural Hub'}
          </h2>

          <RoleSelector>
            <RoleButton 
              type="button"
              $active={activeRole === 'interviewee'} 
              onClick={() => setActiveRole('interviewee')}
            >
              🎯 Candidate
            </RoleButton>
            <RoleButton 
              type="button"
              $active={activeRole === 'interviewer'} 
              onClick={() => setActiveRole('interviewer')}
            >
              📊 Recruiter
            </RoleButton>
          </RoleSelector>

          {activeRole === 'interviewee' && (
            <InputGroup>
              <InputIcon>👤</InputIcon>
              <Input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </InputGroup>
          )}
          
          <InputGroup>
            <InputIcon>📧</InputIcon>
            <Input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </InputGroup>
          
          <InputGroup>
            <InputIcon>🔒</InputIcon>
            <Input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </InputGroup>

          <SubmitButton type="submit" disabled={isLoading}>
            {isLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <LoadingSpinner />
                {activeRole === 'interviewee' ? 'Initializing Neural Scan...' : 'Accessing Neural Hub...'}
              </div>
            ) : (
              activeRole === 'interviewee' ? '🚀 AI Interview' : '🔍 Access Dashboard'
            )}
          </SubmitButton>

          <p style={{ 
            textAlign: 'center', 
            marginTop: '1.5rem', 
            color: '#6b7280', 
            fontSize: '0.9rem',
            lineHeight: '1.5'
          }}>
            {activeRole === 'interviewee' 
              ? 'Your AI interview will analyze communication skills, problem-solving, and cultural fit' 
              : 'Monitor live interviews, review AI insights, and make data-driven hiring decisions'
            }
          </p>
        </Form>
      </FormContainer>
    </Container>
  );
};

export default LoginForm;