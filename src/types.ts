export type Category = "todas" | "trabajo" | "personal";

export interface Task {
  id: string | number;
  title: string;
  completed: boolean;
  createdAt: string;   // ISO
  category?: Category; // NUEVO (si aún no lo tenías)
  dueAt?: string;      // NUEVO (ISO con fecha y hora)
}
