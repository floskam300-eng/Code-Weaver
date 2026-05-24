import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { useDatabase } from "@/context/DatabaseContext";
import { Appointment, AppointmentWithTeacher } from "@/constants/database";
import * as Notifications from "expo-notifications";

async function scheduleAppointmentNotification(
  id: number,
  title: string,
  teacherName: string | null,
  date: Date
) {
  if (Platform.OS === "web") return;
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") return;

    const now = new Date();
    if (date <= now) return;

    const body = teacherName
      ? `${title} - مع ${teacherName}`
      : title;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "تذكير بالاجتماع",
        body,
        data: { appointmentId: id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
      },
    });
  } catch (err) {
    console.warn("خطأ في جدولة الإشعار:", err);
  }
}

export function useAppointments(options?: { weekOnly?: boolean; teacherId?: number }) {
  const { db, isReady, refreshKey, triggerRefresh } = useDatabase();
  const [appointments, setAppointments] = useState<AppointmentWithTeacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const weekOnly = options?.weekOnly ?? false;
  const teacherId = options?.teacherId;

  const fetchAppointments = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    setError(null);
    try {
      let query = `
        SELECT a.*, t.name as teacher_name
        FROM appointments a
        LEFT JOIN teachers t ON a.teacher_id = t.id
        WHERE 1=1
      `;
      const params: (string | number)[] = [];

      if (weekOnly) {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(todayStart);
        weekEnd.setDate(todayStart.getDate() + 7);
        weekEnd.setHours(23, 59, 59, 999);

        query += " AND a.appointment_date >= ? AND a.appointment_date <= ?";
        params.push(todayStart.toISOString(), weekEnd.toISOString());
      }

      if (teacherId != null) {
        query += " AND a.teacher_id = ?";
        params.push(teacherId);
      }

      query += " ORDER BY a.appointment_date ASC";

      const rows = await db.getAllAsync<AppointmentWithTeacher>(query, params);
      setAppointments(rows);
    } catch (err) {
      console.error("fetchAppointments error:", err);
      setError("فشل تحميل الاجتماعات");
    } finally {
      setLoading(false);
    }
  }, [db, weekOnly, teacherId]);

  useEffect(() => {
    if (isReady) {
      fetchAppointments();
    } else {
      setLoading(false);
    }
  }, [isReady, fetchAppointments, refreshKey]);

  const addAppointment = useCallback(
    async (data: Omit<Appointment, "id">, teacherName?: string | null) => {
      if (!db) throw new Error("قاعدة البيانات غير متاحة");

      if (!data.title?.trim()) {
        throw new Error("عنوان الاجتماع مطلوب");
      }

      const date = new Date(data.appointment_date);
      if (isNaN(date.getTime())) {
        throw new Error("تاريخ غير صالح");
      }

      const result = await db.runAsync(
        `INSERT INTO appointments (teacher_id, title, appointment_date, is_completed, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [
          data.teacher_id ?? null,
          data.title.trim(),
          data.appointment_date,
          data.is_completed ?? 0,
          data.notes?.trim() || null,
        ]
      );
      const newId = result.lastInsertRowId;
      await scheduleAppointmentNotification(
        newId,
        data.title,
        teacherName ?? null,
        date
      );
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  const toggleCompleted = useCallback(
    async (id: number, current: number) => {
      if (!db) return;
      await db.runAsync(
        "UPDATE appointments SET is_completed = ? WHERE id = ?",
        [current === 1 ? 0 : 1, id]
      );
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  const deleteAppointment = useCallback(
    async (id: number) => {
      if (!db) return;
      await db.runAsync("DELETE FROM appointments WHERE id = ?", [id]);
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  const updateAppointment = useCallback(
    async (id: number, data: Partial<Omit<Appointment, "id">>) => {
      if (!db) throw new Error("قاعدة البيانات غير متاحة");

      if (data.title !== undefined && !data.title?.trim()) {
        throw new Error("عنوان الاجتماع لا يمكن أن يكون فارغاً");
      }

      if (data.appointment_date) {
        const date = new Date(data.appointment_date);
        if (isNaN(date.getTime())) {
          throw new Error("تاريخ غير صالح");
        }
      }

      await db.runAsync(
        `UPDATE appointments SET title=?, appointment_date=?, is_completed=?, notes=?
         WHERE id=?`,
        [
          data.title?.trim() ?? "",
          data.appointment_date ?? new Date().toISOString(),
          data.is_completed ?? 0,
          data.notes?.trim() || null,
          id,
        ]
      );
      triggerRefresh();
    },
    [db, triggerRefresh]
  );

  return {
    appointments,
    loading,
    error,
    addAppointment,
    toggleCompleted,
    deleteAppointment,
    updateAppointment,
    refresh: fetchAppointments,
  };
}
