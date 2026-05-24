import { useCallback, useEffect, useState } from "react";
import { useDatabase } from "@/context/DatabaseContext";
import { Teacher, TeacherWithStatus } from "@/constants/database";

export function useTeachers(filters?: {
  statusId?: number | null;
  search?: string;
  centerName?: string;
}) {
  const { db, isReady, refreshKey, triggerRefresh } = useDatabase();
  const [teachers, setTeachers] = useState<TeacherWithStatus[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTeachers = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    try {
      let query = `
        SELECT t.*, s.name as status_name, s.color as status_color
        FROM teachers t
        LEFT JOIN statuses s ON t.status_id = s.id
        WHERE 1=1
      `;
      const params: (string | number)[] = [];

      if (filters?.statusId != null) {
        query += " AND t.status_id = ?";
        params.push(filters.statusId);
      }
      if (filters?.search && filters.search.trim()) {
        query += " AND (t.name LIKE ? OR t.subject LIKE ? OR t.center_name LIKE ?)";
        const term = `%${filters.search.trim()}%`;
        params.push(term, term, term);
      }
      if (filters?.centerName && filters.centerName.trim()) {
        query += " AND t.center_name LIKE ?";
        params.push(`%${filters.centerName.trim()}%`);
      }

      query += " ORDER BY t.created_at DESC";

      const rows = await db.getAllAsync<TeacherWithStatus>(query, params);
      setTeachers(rows);
    } catch (err) {
      console.error("fetchTeachers error:", err);
    } finally {
      setLoading(false);
    }
  }, [db, filters?.statusId, filters?.search, filters?.centerName]);

  useEffect(() => {
    if (isReady) {
      fetchTeachers();
    } else {
      setLoading(false);
    }
  }, [isReady, fetchTeachers, refreshKey]);

  const getTeacher = useCallback(
    async (id: number): Promise<TeacherWithStatus | null> => {
      if (!db) return null;
      return db.getFirstAsync<TeacherWithStatus>(
        `SELECT t.*, s.name as status_name, s.color as status_color
         FROM teachers t LEFT JOIN statuses s ON t.status_id = s.id
         WHERE t.id = ?`,
        [id]
      );
    },
    [db]
  );

  const addTeacher = useCallback(
    async (data: Omit<Teacher, "id" | "created_at">) => {
      if (!db) return;
      await db.runAsync(
        `INSERT INTO teachers (name, subject, center_name, phone, assistant_name, assistant_phone, status_id, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.name,
          data.subject ?? null,
          data.center_name ?? null,
          data.phone,
          data.assistant_name ?? null,
          data.assistant_phone ?? null,
          data.status_id ?? null,
          data.notes ?? null,
        ]
      );
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  const updateTeacher = useCallback(
    async (id: number, data: Partial<Omit<Teacher, "id" | "created_at">>) => {
      if (!db) return;
      await db.runAsync(
        `UPDATE teachers SET name=?, subject=?, center_name=?, phone=?, assistant_name=?, assistant_phone=?, status_id=?, notes=?
         WHERE id=?`,
        [
          data.name ?? "",
          data.subject ?? null,
          data.center_name ?? null,
          data.phone ?? "",
          data.assistant_name ?? null,
          data.assistant_phone ?? null,
          data.status_id ?? null,
          data.notes ?? null,
          id,
        ]
      );
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  const deleteTeacher = useCallback(
    async (id: number) => {
      if (!db) return;
      await db.runAsync("DELETE FROM appointments WHERE teacher_id = ?", [id]);
      await db.runAsync("DELETE FROM teachers WHERE id = ?", [id]);
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  return {
    teachers,
    loading,
    getTeacher,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    refresh: fetchTeachers,
  };
}
