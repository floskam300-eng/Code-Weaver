import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import * as SQLite from "expo-sqlite";
import { CREATE_TABLES_SQL, SEED_STATUSES } from "@/constants/database";

interface DatabaseContextValue {
  db: SQLite.SQLiteDatabase | null;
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
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const initRef = useRef(false);

  const triggerRefresh = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    async function init() {
      try {
        const database = await SQLite.openDatabaseAsync("sales_crm.db");
        await database.execAsync(CREATE_TABLES_SQL);

        const count = await database.getFirstAsync<{ cnt: number }>(
          "SELECT COUNT(*) as cnt FROM statuses"
        );
        if (!count || count.cnt === 0) {
          for (const s of SEED_STATUSES) {
            await database.runAsync(
              "INSERT OR IGNORE INTO statuses (name, color, sort_order) VALUES (?, ?, ?)",
              [s.name, s.color, s.sort_order]
            );
          }
        } else {
          const oldStatuses = {
            "Targeted": "مستهدف",
            "Contacted Assistant": "تم التواصل مع المساعد",
            "Follow-up Needed": "بحاجة للمتابعة",
            "Postponed": "مؤجل",
            "Meeting Scheduled": "تم تحديد موعد اجتماع",
            "Active Subscriber": "مشترك نشط"
          };
          for (const [eng, ara] of Object.entries(oldStatuses)) {
            await database.runAsync(
              "UPDATE statuses SET name = ? WHERE name = ?",
              [ara, eng]
            );
          }
        }

        setDb(database);
        setIsReady(true);
      } catch (err) {
        console.error("DB init error:", err);
      }
    }

    init();
  }, []);

  return (
    <DatabaseContext.Provider value={{ db, isReady, refreshKey, triggerRefresh }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  return useContext(DatabaseContext);
}
