export const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS statuses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS teachers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    subject TEXT,
    center_name TEXT,
    phone TEXT NOT NULL,
    assistant_name TEXT,
    assistant_phone TEXT,
    status_id INTEGER REFERENCES statuses(id),
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER REFERENCES teachers(id),
    title TEXT NOT NULL,
    appointment_date DATETIME NOT NULL,
    is_completed INTEGER DEFAULT 0,
    notes TEXT
  );
`;

export const SEED_STATUSES = [
  { name: "مستهدف", color: "#6366F1", sort_order: 0 },
  { name: "تم التواصل مع المساعد", color: "#F59E0B", sort_order: 1 },
  { name: "بحاجة للمتابعة", color: "#EF4444", sort_order: 2 },
  { name: "مؤجل", color: "#8B5CF6", sort_order: 3 },
  { name: "تم تحديد موعد اجتماع", color: "#3B82F6", sort_order: 4 },
  { name: "مشترك نشط", color: "#10B981", sort_order: 5 },
];

export interface Status {
  id: number;
  name: string;
  color: string;
  sort_order: number;
}

export interface Teacher {
  id: number;
  name: string;
  subject: string | null;
  center_name: string | null;
  phone: string;
  assistant_name: string | null;
  assistant_phone: string | null;
  status_id: number | null;
  notes: string | null;
  created_at: string;
}

export interface TeacherWithStatus extends Teacher {
  status_name: string | null;
  status_color: string | null;
}

export interface Appointment {
  id: number;
  teacher_id: number | null;
  title: string;
  appointment_date: string;
  is_completed: number;
  notes: string | null;
}

export interface AppointmentWithTeacher extends Appointment {
  teacher_name: string | null;
}
