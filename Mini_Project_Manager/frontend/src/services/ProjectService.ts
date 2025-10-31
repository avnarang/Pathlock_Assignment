import { api } from "../api/axios";

export type Project = {
  id: number;
  title: string;
  description?: string | null;
  createdAt?: string; // if your API returns it
};

export const ProjectService = {
  async list(): Promise<Project[]> {
    const { data } = await api.get("/projects");
    return data;
  },
  async get(id: number): Promise<Project> {
    const { data } = await api.get(`/projects/${id}`);
    return data;
  },
  async create(payload: { title: string; description?: string | null }): Promise<Project> {
    const { data } = await api.post("/projects", payload);
    return data;
  },
  async remove(id: number) {
    await api.delete(`/projects/${id}`);
  },
};
