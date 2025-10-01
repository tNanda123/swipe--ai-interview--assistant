// pages/Interviewer.jsx
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import CandidateCard from '../components/CandidateCard';
import CandidateDetails from '../components/CandidateDetails';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const slideIn = keyframes`
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 1rem;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: white;
  border-radius: 20px;
  margin-bottom: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  animation: ${fadeIn} 0.6s ease;
  width:100%;

  @media(min-width:1200px){
  max-width:1600px;}
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    padding:1rem;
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
    color: #1f2937;
  }
  p {
    margin: 0;
    color: #6b7280;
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

const Dashboard = styled.div`
  max-width: 1600px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: ${props => props.$hasDetails ? '1fr 500px' : '1fr'};
  gap: 2rem;
  transition: grid-template-columns 0.3s ease;
  @media (min-width: 1200px) {
    max-width:1600px;
  }
  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const MainContent = styled.div`
  background: white;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  animation: ${fadeIn} 0.8s ease;
  width:100%;
  
  @media (max-width: 768px) {
    padding: 1rem;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
  @media (min-width: 1400px) {
    grid-template-columns: repeat(5, 1fr);
  }
`;

const StatCard = styled.div`
  background: linear-gradient(135deg, ${props => props.$color});
  color: white;
  padding: 1.5rem;
  border-radius: 15px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
  
  &:hover {
    transform: translateY(-3px);
  }
  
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

const FilterBar = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  align-items: center;
`;

const FilterButton = styled.button`
  background: ${props => props.$active ? '#667eea' : 'white'};
  color: ${props => props.$active ? 'white' : '#374151'};
  border: 2px solid ${props => props.$active ? '#667eea' : '#d1d5db'};
  padding: 0.5rem 1rem;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  font-weight: 600;

  &:hover {
    border-color: #667eea;
    color: ${props => props.$active ? 'white' : '#667eea'};
  }
`;

const SearchInput = styled.input`
  flex: 1;
  min-width: 250px;
  padding: 0.75rem 1rem;
  border: 2px solid #d1d5db;
  border-radius: 20px;
  font-size: 0.9rem;
  transition: border-color 0.3s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
     @media (min-width: 1400px) {
    min-width: 400px;
  }
`;

const CandidateList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-height: calc(100vh - 400px);
  overflow-y: auto;
  padding-right: 0.5rem;
  
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 10px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
    @media (min-width: 1400px) {
    max-height: calc(100vh - 350px);
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #6b7280;
  
  .icon {
    font-size: 4rem;
    margin-bottom: 1rem;
    opacity: 0.5;
  }
  
  h3 {
    color: #374151;
    margin-bottom: 0.5rem;
  }
`;

const DetailsPanel = styled.div`
  background: white;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  animation: ${slideIn} 0.3s ease;
  max-height: calc(100vh - 150px);
  overflow-y: auto;
  position: sticky;
  top: 1rem;
  
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 10px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
  }
  
  @media (max-width: 1200px) {
    position: relative;
    top: 0;
    max-height: none;
  }
     @media (max-width: 1200px) {
    position: relative;
    top: 0;
    max-height: none;
    min-width: auto;
  }
`;

const CloseButton = styled.button`
  background: #f3f4f6;
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  transition: all 0.3s ease;

  &:hover {
    background: #e5e7eb;
    color: #374151;
  }
`;

const Interviewer = () => {
  const navigate = useNavigate();
  const candidates = useSelector(state => state.candidate.candidates);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || user.role !== 'interviewer') {
      navigate('/login');
      return;
    }
    setCurrentUser(user);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    window.location.href = '/login';
  };

  const filteredCandidates = candidates.filter(candidate => {
    const matchesFilter = filter === 'all' || 
      (filter === 'high' && candidate.score >= 80) ||
      (filter === 'medium' && candidate.score >= 60 && candidate.score < 80) ||
      (filter === 'low' && candidate.score < 60);
    
    const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: candidates.length,
    high: candidates.filter(c => c.score >= 80).length,
    medium: candidates.filter(c => c.score >= 60 && c.score < 80).length,
    low: candidates.filter(c => c.score < 60).length,
    average: candidates.length > 0 ? 
      Math.round(candidates.reduce((sum, c) => sum + c.score, 0) / candidates.length) : 0
  };

  if (!currentUser) {
    return <div>Loading...</div>;
  }

  return (
    <Container>
      <Header>
        <UserInfo>
          <Avatar src={currentUser.avatar} alt={currentUser.name} />
          <UserDetails>
            <h3>{currentUser.name}</h3>
            <p>Interviewer Dashboard</p>
          </UserDetails>
        </UserInfo>
        
        <LogoutButton onClick={handleLogout}>
          Logout
        </LogoutButton>
      </Header>

      <Dashboard $hasDetails={!!selectedCandidate}>
        <MainContent>
          <h2 style={{ marginBottom: '1.5rem', color: '#1f2937' }}>Candidate Analytics</h2>
          
          <StatsGrid>
            <StatCard $color="#667eea, #764ba2">
              <div className="value">{stats.total}</div>
              <div className="label">Total Candidates</div>
            </StatCard>
            
            <StatCard $color="#10b981, #34d399">
              <div className="value">{stats.high}</div>
              <div className="label">High Scores (80+)</div>
            </StatCard>
            
            <StatCard $color="#f59e0b, #fbbf24">
              <div className="value">{stats.medium}</div>
              <div className="label">Medium Scores</div>
            </StatCard>
            
            <StatCard $color="#ef4444, #f87171">
              <div className="value">{stats.low}</div>
              <div className="label">Needs Review</div>
            </StatCard>
            
            <StatCard $color="#8b5cf6, #a78bfa">
              <div className="value">{stats.average}%</div>
              <div className="label">Average Score</div>
            </StatCard>
          </StatsGrid>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <h3 style={{ color: '#1f2937', margin: 0 }}>Candidate Evaluations</h3>
            <SearchInput
              type="text"
              placeholder="Search by name, email, or skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <FilterBar>
            <FilterButton 
              $active={filter === 'all'} 
              onClick={() => setFilter('all')}
            >
              All ({candidates.length})
            </FilterButton>
            <FilterButton 
              $active={filter === 'high'} 
              onClick={() => setFilter('high')}
            >
              High Score ({stats.high})
            </FilterButton>
            <FilterButton 
              $active={filter === 'medium'} 
              onClick={() => setFilter('medium')}
            >
              Medium ({stats.medium})
            </FilterButton>
            <FilterButton 
              $active={filter === 'low'} 
              onClick={() => setFilter('low')}
            >
              Low Score ({stats.low})
            </FilterButton>
          </FilterBar>

          {filteredCandidates.length === 0 ? (
            <EmptyState>
              <div className="icon">📋</div>
              <h3>No candidates found</h3>
              <p>
                {candidates.length === 0 
                  ? "No interviews have been completed yet. Candidates will appear here once they finish their interviews."
                  : "No candidates match your current filters. Try adjusting your search or filter criteria."
                }
              </p>
            </EmptyState>
          ) : (
            <CandidateList>
              {filteredCandidates.map(candidate => (
                <CandidateCard 
                  key={candidate.id} 
                  candidate={candidate} 
                  onClick={setSelectedCandidate}
                  isSelected={selectedCandidate?.id === candidate.id}
                />
              ))}
            </CandidateList>
          )}
        </MainContent>

        {selectedCandidate && (
          <DetailsPanel>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start', 
              marginBottom: '1.5rem' 
            }}>
              <h3 style={{ margin: 0, color: '#1f2937' }}>Candidate Details</h3>
              <CloseButton onClick={() => setSelectedCandidate(null)}>
                ×
              </CloseButton>
            </div>
            <CandidateDetails candidate={selectedCandidate} />
          </DetailsPanel>
        )}
      </Dashboard>
    </Container>
  );
};

export default Interviewer;