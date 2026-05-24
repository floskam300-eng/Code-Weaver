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
  const [error, setError] = useState<string | null>(null);

  const statusId = filters?.statusId;
  const search = filters?.search;
  const centerName = filters?.centerName;

  const fetchTeachers = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    setError(null);
    try {
      let query = `
        SELECT t.*, s.name as status_name, s.color as status_color
        FROM teachers t
        LEFT JOIN statuses s ON t.status_id = s.id
        WHERE 1=1
      `;
      const params: (string | number)[] = [];

      if (statusId != null) {
        query += " AND t.status_id = ?";
        params.push(statusId);
      }
      if (search && search.trim()) {
        query += " AND (t.name LIKE ? OR t.subject LIKE ? OR t.center_name LIKE ? OR t.phone LIKE ?)";
        const term = `%${search.trim()}%`;
        params.push(term, term, term, term);
      }
      if (centerName && centerName.trim()) {
        query += " AND t.center_name LIKE ?";
        params.push(`%${centerName.trim()}%`);
      }

      query += " ORDER BY t.created_at DESC";

      const rows = await db.getAllAsync<TeacherWithStatus>(query, params);
      setTeachers(rows);
    } catch (err) {
      console.error("fetchTeachers error:", err);
      setError("فشل تحميل بيانات المعلمين");
    } finally {
      setLoading(false);
    }
  }, [db, statusId, search, centerName]);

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
      if (!id || isNaN(id)) return null;
      try {
        return await db.getFirstAsync<TeacherWithStatus>(
          `SELECT t.*, s.name as status_name, s.color as status_color
           FROM teachers t LEFT JOIN statuses s ON t.status_id = s.id
           WHERE t.id = ?`,
          [id]
        );
      } catch {
        return null;
      }
    },
    [db]
  );

  const addTeacher = useCallback(
    async (data: Omit<Teacher, "id" | "created_at">) => {
      if (!db) throw new Error("قاعدة البيانات غير متاحة");

      if (!data.name?.trim()) throw new Error("اسم المعلم مطلوب");
      if (!data.phone?.trim()) throw new Error("رقم الهاتف مطلوب");

      await db.runAsync(
        `INSERT INTO teachers (name, subject, center_name, phone, assistant_name, assistant_phone, status_id, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.name.trim(),
          data.subject?.trim() || null,
          data.center_name?.trim() || null,
          data.phone.trim(),
          data.assistant_name?.trim() || null,
          data.assistant_phone?.trim() || null,
          data.status_id ?? null,
          data.notes?.trim() || null,
        ]
      );
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  const updateTeacher = useCallback(
    async (id: number, data: Partial<Omit<Teacher, "id" | "created_at">>) => {
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      if (!id || isNaN(id)) throw new Error("معرّف المعلم غير صالح");

      if (data.name !== undefined && !data.name?.trim()) {
        throw new Error("اسم المعلم لا يمكن أن يكون فارغاً");
      }
      if (data.phone !== undefined && !data.phone?.trim()) {
        throw new Error("رقم الهاتف لا يمكن أن يكون فارغاً");
      }

      await db.runAsync(
        `UPDATE teachers SET name=?, subject=?, center_name=?, phone=?, assistant_name=?, assistant_phone=?, status_id=?, notes=?
         WHERE id=?`,
        [
          data.name?.trim() ?? "",
          data.subject?.trim() || null,
          data.center_name?.trim() || null,
          data.phone?.trim() ?? "",
          data.assistant_name?.trim() || null,
          data.assistant_phone?.trim() || null,
          data.status_id ?? null,
          data.notes?.trim() || null,
          id,
        ]
      );
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  const deleteTeacher = useCallback(
    async (id: number) => {
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      if (!id || isNaN(id)) throw new Error("معرّف المعلم غير صالح");

      await db.runAsync("DELETE FROM appointments WHERE teacher_id = ?", [id]);
      await db.runAsync("DELETE FROM teachers WHERE id = ?", [id]);
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  return {
    teachers,
    loading,
    error,
    getTeacher,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    refresh: fetchTeachers,
  };
}
