import { useCallback, useEffect, useState } from "react";
import { useDatabase } from "@/context/DatabaseContext";
import { Status } from "@/constants/database";

export function useStatuses() {
  const { db, isReady, refreshKey, triggerRefresh } = useDatabase();
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStatuses = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    try {
      const rows = await db.getAllAsync<Status>(
        "SELECT * FROM statuses ORDER BY sort_order ASC"
      );
      setStatuses(rows);
    } catch (err) {
      console.error("fetchStatuses error:", err);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    if (isReady) {
      fetchStatuses();
    } else {
      setLoading(false);
    }
  }, [isReady, fetchStatuses, refreshKey]);

  const addStatus = useCallback(
    async (name: string, color: string) => {
      if (!db) return;
      const maxOrder = await db.getFirstAsync<{ max_order: number | null }>(
        "SELECT MAX(sort_order) as max_order FROM statuses"
      );
      const nextOrder = (maxOrder?.max_order ?? -1) + 1;
      await db.runAsync(
        "INSERT INTO statuses (name, color, sort_order) VALUES (?, ?, ?)",
        [name, color, nextOrder]
      );
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  const updateStatus = useCallback(
    async (id: number, name: string, color: string) => {
      if (!db) return;
      await db.runAsync(
        "UPDATE statuses SET name = ?, color = ? WHERE id = ?",
        [name, color, id]
      );
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  const deleteStatus = useCallback(
    async (id: number, migrateTo?: number | null) => {
      if (!db) return;
      if (migrateTo != null) {
        await db.runAsync(
          "UPDATE teachers SET status_id = ? WHERE status_id = ?",
          [migrateTo, id]
        );
      } else {
        await db.runAsync(
          "UPDATE teachers SET status_id = NULL WHERE status_id = ?",
          [id]
        );
      }
      await db.runAsync("DELETE FROM statuses WHERE id = ?", [id]);
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  return { statuses, loading, addStatus, updateStatus, deleteStatus, refresh: fetchStatuses };
}
