import { api } from "../api/axios";

export type Task = {
  id: number;
  title: string;
  isCompleted: boolean;
  dueDate?: string | null;
};

export const TaskService = {
  async list(projectId: number): Promise<Task[]> {
    const { data } = await api.get(`/projects/${projectId}/tasks`);
    return data;
  },
  async create(projectId: number, payload: { title: string; dueDate?: string | null }): Promise<Task> {
    const { data } = await api.post(`/projects/${projectId}/tasks`, payload);
    return data;
  },
  async toggle(projectId: number, taskId: number): Promise<Task> {
    const { data } = await api.put(`/projects/${projectId}/tasks/${taskId}/toggle`, {});
    return data;
  },
  async remove(projectId: number, taskId: number) {
    await api.delete(`/projects/${projectId}/tasks/${taskId}`);
  },
};
