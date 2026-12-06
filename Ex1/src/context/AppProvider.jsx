import { useEffect, useReducer } from 'react';
import { AppDispatchContext, AppStateContext } from './appContexts';
import { appReducer, initialAppState } from './appReducer';

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialAppState);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}