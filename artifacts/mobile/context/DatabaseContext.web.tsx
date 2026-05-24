import React, { createContext, useContext } from "react";

interface DatabaseContextValue {
  db: null;
  isReady: boolean;
  refreshKey: number;
  triggerRefresh: () => void;
}

const DatabaseContext = createContext<DatabaseContextValue>({
  db: null,
  isReady: false,
  refreshKey: 0,
  triggerRefresh: () => {},
});

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  return (
    <DatabaseContext.Provider
      value={{ db: null, isReady: false, refreshKey: 0, triggerRefresh: () => {} }}
    >
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  return useContext(DatabaseContext);
}
