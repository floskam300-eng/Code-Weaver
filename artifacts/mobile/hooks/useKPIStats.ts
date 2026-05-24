import { useCallback, useEffect, useState } from "react";
import { useDatabase } from "@/context/DatabaseContext";

export interface KPIStat {
  status_id: number;
  status_name: string;
  status_color: string;
  count: number;
}

export function useKPIStats() {
  const { db, isReady, refreshKey } = useDatabase();
  const [stats, setStats] = useState<KPIStat[]>([]);
  const [totalTeachers, setTotalTeachers] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    try {
      const rows = await db.getAllAsync<KPIStat>(
        `SELECT s.id as status_id, s.name as status_name, s.color as status_color,
         COUNT(t.id) as count
         FROM statuses s
         LEFT JOIN teachers t ON t.status_id = s.id
         GROUP BY s.id
         ORDER BY s.sort_order ASC`
      );
      setStats(rows);
      const total = await db.getFirstAsync<{ cnt: number }>(
        "SELECT COUNT(*) as cnt FROM teachers"
      );
      setTotalTeachers(total?.cnt ?? 0);
    } catch (err) {
      console.error("fetchStats error:", err);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    if (isReady) {
      fetchStats();
    } else {
      setLoading(false);
    }
  }, [isReady, fetchStats, refreshKey]);

  return { stats, totalTeachers, loading };
}
