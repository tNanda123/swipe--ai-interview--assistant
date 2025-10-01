// redux/middleware/websocketMiddleware.js
import { connectWebSocket } from '../../utils/websocket';

const websocketMiddleware = (store) => (next) => (action) => {
  if (action.type === 'session/startSession') {
    const interviewId = action.payload.id;
    const ws = connectWebSocket(interviewId);
    
    ws.on('SESSION_UPDATED', (data) => {
      store.dispatch({ type: 'session/updateSession', payload: data });
    });
    
    ws.on('CANDIDATE_ADDED', (data) => {
      store.dispatch({ type: 'candidate/addCandidate', payload: data });
    });
  }
  
  return next(action);
};

export default websocketMiddleware;