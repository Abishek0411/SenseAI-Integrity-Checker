import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { Flag, SessionData, AnswerSnapshot, ReflectionResponse } from '../types/monitoring';

interface MonitoringState {
  currentSession: SessionData | null;
  isMonitoring: boolean;
  webcamActive: boolean;
  micActive: boolean;
  reflectionModal: {
    isOpen: boolean;
    flagId?: string;
  };
}

type MonitoringAction =
  | { type: 'START_SESSION'; payload: { sessionId: string } }
  | { type: 'END_SESSION' }
  | { type: 'ADD_FLAG'; payload: Flag }
  | { type: 'ADD_ANSWER_SNAPSHOT'; payload: AnswerSnapshot }
  | { type: 'SET_WEBCAM_STATUS'; payload: boolean }
  | { type: 'SET_MIC_STATUS'; payload: boolean }
  | { type: 'OPEN_REFLECTION_MODAL'; payload: string }
  | { type: 'CLOSE_REFLECTION_MODAL' }
  | { type: 'ADD_REFLECTION_RESPONSE'; payload: ReflectionResponse };

const initialState: MonitoringState = {
  currentSession: null,
  isMonitoring: false,
  webcamActive: false,
  micActive: false,
  reflectionModal: {
    isOpen: false,
  },
};

function monitoringReducer(state: MonitoringState, action: MonitoringAction): MonitoringState {
  switch (action.type) {
    case 'START_SESSION':
      return {
        ...state,
        currentSession: {
          sessionId: action.payload.sessionId,
          startTime: Date.now(),
          flags: [],
          answerSnapshots: [],
          isActive: true,
        },
        isMonitoring: true,
      };

    case 'END_SESSION':
      return {
        ...state,
        currentSession: state.currentSession
          ? { ...state.currentSession, endTime: Date.now(), isActive: false }
          : null,
        isMonitoring: false,
      };

    case 'ADD_FLAG':
      return {
        ...state,
        currentSession: state.currentSession
          ? {
              ...state.currentSession,
              flags: [...state.currentSession.flags, action.payload],
            }
          : null,
      };

    case 'ADD_ANSWER_SNAPSHOT':
      return {
        ...state,
        currentSession: state.currentSession
          ? {
              ...state.currentSession,
              answerSnapshots: [...state.currentSession.answerSnapshots, action.payload],
            }
          : null,
      };

    case 'SET_WEBCAM_STATUS':
      return { ...state, webcamActive: action.payload };

    case 'SET_MIC_STATUS':
      return { ...state, micActive: action.payload };

    case 'OPEN_REFLECTION_MODAL':
      return {
        ...state,
        reflectionModal: { isOpen: true, flagId: action.payload },
      };

    case 'CLOSE_REFLECTION_MODAL':
      return {
        ...state,
        reflectionModal: { isOpen: false },
      };

    default:
      return state;
  }
}

interface MonitoringContextType {
  state: MonitoringState;
  startSession: () => void;
  endSession: () => void;
  addFlag: (flag: Omit<Flag, 'id'>) => void;
  addAnswerSnapshot: (snapshot: AnswerSnapshot) => void;
  setWebcamStatus: (active: boolean) => void;
  setMicStatus: (active: boolean) => void;
  openReflectionModal: (flagId: string) => void;
  closeReflectionModal: () => void;
}

const MonitoringContext = createContext<MonitoringContextType | undefined>(undefined);

export function MonitoringProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(monitoringReducer, initialState);

  const startSession = useCallback(() => {
    const sessionId = `session_${Date.now()}`;
    dispatch({ type: 'START_SESSION', payload: { sessionId } });
  }, []);

  const endSession = useCallback(() => {
    dispatch({ type: 'END_SESSION' });
  }, []);

  const addFlag = useCallback((flag: Omit<Flag, 'id'>) => {
    const newFlag: Flag = {
      ...flag,
      id: `flag_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    dispatch({ type: 'ADD_FLAG', payload: newFlag });
  }, []);

  const addAnswerSnapshot = useCallback((snapshot: AnswerSnapshot) => {
    dispatch({ type: 'ADD_ANSWER_SNAPSHOT', payload: snapshot });
  }, []);

  const setWebcamStatus = useCallback((active: boolean) => {
    dispatch({ type: 'SET_WEBCAM_STATUS', payload: active });
  }, []);

  const setMicStatus = useCallback((active: boolean) => {
    dispatch({ type: 'SET_MIC_STATUS', payload: active });
  }, []);

  const openReflectionModal = useCallback((flagId: string) => {
    dispatch({ type: 'OPEN_REFLECTION_MODAL', payload: flagId });
  }, []);

  const closeReflectionModal = useCallback(() => {
    dispatch({ type: 'CLOSE_REFLECTION_MODAL' });
  }, []);

  return (
    <MonitoringContext.Provider
      value={{
        state,
        startSession,
        endSession,
        addFlag,
        addAnswerSnapshot,
        setWebcamStatus,
        setMicStatus,
        openReflectionModal,
        closeReflectionModal,
      }}
    >
      {children}
    </MonitoringContext.Provider>
  );
}

export function useMonitoring() {
  const context = useContext(MonitoringContext);
  if (context === undefined) {
    throw new Error('useMonitoring must be used within a MonitoringProvider');
  }
  return context;
}