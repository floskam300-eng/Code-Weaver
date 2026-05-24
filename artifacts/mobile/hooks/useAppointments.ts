import { useCallback, useEffect, useState } from "react";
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

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Meeting Reminder",
        body: teacherName
          ? `${title} with ${teacherName}`
          : title,
        data: { appointmentId: id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
      },
    });
  } catch (err) {
    console.warn("Notification scheduling error:", err);
  }
}

export function useAppointments(options?: { weekOnly?: boolean; teacherId?: number }) {
  const { db, isReady, refreshKey, triggerRefresh } = useDatabase();
  const [appointments, setAppointments] = useState<AppointmentWithTeacher[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    try {
      let query = `
        SELECT a.*, t.name as teacher_name
        FROM appointments a
        LEFT JOIN teachers t ON a.teacher_id = t.id
        WHERE 1=1
      `;
      const params: (string | number)[] = [];

      if (options?.weekOnly) {
        const now = new Date();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        query += " AND a.appointment_date >= ? AND a.appointment_date <= ?";
        params.push(startOfWeek.toISOString(), endOfWeek.toISOString());
      }

      if (options?.teacherId != null) {
        query += " AND a.teacher_id = ?";
        params.push(options.teacherId);
      }

      query += " ORDER BY a.appointment_date ASC";

      const rows = await db.getAllAsync<AppointmentWithTeacher>(query, params);
      setAppointments(rows);
    } catch (err) {
      console.error("fetchAppointments error:", err);
    } finally {
      setLoading(false);
    }
  }, [db, options?.weekOnly, options?.teacherId]);

  useEffect(() => {
    if (isReady) {
      fetchAppointments();
    } else {
      setLoading(false);
    }
  }, [isReady, fetchAppointments, refreshKey]);

  const addAppointment = useCallback(
    async (data: Omit<Appointment, "id">, teacherName?: string | null) => {
      if (!db) return;
      const result = await db.runAsync(
        `INSERT INTO appointments (teacher_id, title, appointment_date, is_completed, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [
          data.teacher_id ?? null,
          data.title,
          data.appointment_date,
          data.is_completed ?? 0,
          data.notes ?? null,
        ]
      );
      const newId = result.lastInsertRowId;
      await scheduleAppointmentNotification(
        newId,
        data.title,
        teacherName ?? null,
        new Date(data.appointment_date)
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
      if (!db) return;
      await db.runAsync(
        `UPDATE appointments SET title=?, appointment_date=?, is_completed=?, notes=?
         WHERE id=?`,
        [
          data.title ?? "",
          data.appointment_date ?? new Date().toISOString(),
          data.is_completed ?? 0,
          data.notes ?? null,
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
    addAppointment,
    toggleCompleted,
    deleteAppointment,
    updateAppointment,
    refresh: fetchAppointments,
  };
}
