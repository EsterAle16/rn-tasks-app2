import { api } from "./client";
import type { Task } from "../types";
import type { Category } from "../types";

export async function listTasks(): Promise<Task[]> {
  const { data } = await api.get<Task[]>("/tasks");
  return [...data].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createTask(
  title: string,
  opts?: { category?: Category; dueAt?: string }
): Promise<Task> {
  const payload = {
    title,
    completed: false,
    createdAt: new Date().toISOString(),
    category: opts?.category ?? "todas",
    dueAt: opts?.dueAt ?? undefined,
  };
  const { data } = await api.post<Task>("/tasks", payload);
  return data;
}

export async function setCompleted(id: string | number, completed: boolean): Promise<Task> {
  const { data } = await api.patch<Task>(`/tasks/${id}`, { completed });
  return data;
}

export async function deleteTask(id: string | number): Promise<void> {
  await api.delete(`/tasks/${id}`);
}
