// redux/store.js
import { configureStore } from '@reduxjs/toolkit';
import candidateReducer from './slices/candidateSlice';
import sessionReducer from './slices/sessionSlice';
import { 
  persistStore, 
  persistReducer, 
  FLUSH, 
  REHYDRATE, 
  PAUSE, 
  PERSIST, 
  PURGE, 
  REGISTER 
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from 'redux';

// Persist configuration
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['candidate', 'session'], // Only persist these reducers
  version: 1,
  // Optional: You can add migration strategies if needed
  // migrate: createMigrate(migrations, { debug: false }),
};

// Combine reducers
const rootReducer = combineReducers({
  candidate: candidateReducer,
  session: sessionReducer,
});

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        // Ignore these paths in the state (if you have non-serializable data)
        ignoredPaths: ['register'], // Add any non-serializable paths here
      },
      // You can also add other middleware configurations
      immutableCheck: {
        ignoredPaths: ['register'], // Add paths to ignore for immutable checks
      },
    }),
  // Optional: Add dev tools configuration
  devTools: process.env.NODE_ENV !== 'production',
});

// Create persistor
export const persistor = persistStore(store);

// Optional: Types for TypeScript (if using TypeScript)
/*
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
*/