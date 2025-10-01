// redux/slices/candidateSlice.js
import { createSlice } from '@reduxjs/toolkit';

// Initial state with proper structure
const initialState = {
  candidates: [],
  totalCandidates: 0,
  loading: false,
  error: null
};

const candidateSlice = createSlice({
  name: 'candidate',
  initialState,
  reducers: {
    addCandidate: (state, action) => {
      try {
        const newCandidate = action.payload;
        
        // Validate the candidate data
        if (!newCandidate || !newCandidate.id) {
          console.error('Invalid candidate data:', newCandidate);
          return;
        }

        // Check if candidate already exists
        const existingIndex = state.candidates.findIndex(
          candidate => candidate.id === newCandidate.id
        );
        
        if (existingIndex === -1) {
          // Add new candidate
          state.candidates.push(newCandidate);
          state.totalCandidates = state.candidates.length;
        } else {
          // Update existing candidate
          state.candidates[existingIndex] = {
            ...state.candidates[existingIndex],
            ...newCandidate
          };
        }
        
        console.log('Candidate added/updated successfully. Total:', state.totalCandidates);
      } catch (error) {
        console.error('Error in addCandidate reducer:', error);
        state.error = error.message;
      }
    },
    
    updateCandidate: (state, action) => {
      try {
        const { id, updates } = action.payload;
        const candidateIndex = state.candidates.findIndex(candidate => candidate.id === id);
        
        if (candidateIndex !== -1) {
          state.candidates[candidateIndex] = {
            ...state.candidates[candidateIndex],
            ...updates
          };
        }
      } catch (error) {
        console.error('Error in updateCandidate reducer:', error);
        state.error = error.message;
      }
    },
    
    removeCandidate: (state, action) => {
      try {
        const id = action.payload;
        state.candidates = state.candidates.filter(candidate => candidate.id !== id);
        state.totalCandidates = state.candidates.length;
      } catch (error) {
        console.error('Error in removeCandidate reducer:', error);
        state.error = error.message;
      }
    },
    
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    
    setError: (state, action) => {
      state.error = action.payload;
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    // Clear all candidates (useful for testing/logout)
    clearAllCandidates: (state) => {
      state.candidates = [];
      state.totalCandidates = 0;
      state.error = null;
    },
    
    // Initialize with mock data for development
    initializeWithMockData: (state) => {
      const mockCandidates = [
        {
          id: '1',
          name: 'John Doe',
          email: 'john.doe@example.com',
          score: 85,
          skills: ['JavaScript', 'React', 'Node.js'],
          experience: '5 years',
          education: 'Bachelor in Computer Science',
          status: 'Completed',
          interviewDate: new Date().toISOString(),
          duration: 45
        },
        {
          id: '2', 
          name: 'Jane Smith',
          email: 'jane.smith@example.com',
          score: 72,
          skills: ['Python', 'Django', 'PostgreSQL'],
          experience: '3 years',
          education: 'Master in Software Engineering',
          status: 'Completed',
          interviewDate: new Date().toISOString(),
          duration: 38
        }
      ];
      
      state.candidates = mockCandidates;
      state.totalCandidates = mockCandidates.length;
    }
  }
});

export const {
  addCandidate,
  updateCandidate,
  removeCandidate,
  setLoading,
  setError,
  clearError,
  clearAllCandidates,
  initializeWithMockData
} = candidateSlice.actions;

export default candidateSlice.reducer;