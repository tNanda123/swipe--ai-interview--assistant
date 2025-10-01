import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentSession: null,
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    startSession: (state, action) => {
      state.currentSession = action.payload;
    },
    updateSession: (state, action) => {
      state.currentSession = { ...state.currentSession, ...action.payload };
    },
    endSession: (state) => {
      state.currentSession = null;
    },
  },
});

export const { startSession, updateSession, endSession } = sessionSlice.actions;
export default sessionSlice.reducer;
