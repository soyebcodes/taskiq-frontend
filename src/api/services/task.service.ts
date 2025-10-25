import api from "../axios";
import type {
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  AIPrioritizeResponse,
} from "../../types/task.types";

export const taskService = {
  // Get all tasks with optional filters
  async getTasks(filters?: {
    status?: string;
    priority?: string;
    labels?: string[];
  }): Promise<Task[]> {
    const { data } = await api.get<{ tasks: Task[] }>("/tasks", {
      params: filters,
    });
    return data.tasks;
  },

  // Get single task
  async getTask(id: string): Promise<Task> {
    const { data } = await api.get<{ task: Task }>(`/tasks/${id}`);
    return data.task;
  },

  // Create new task
  async createTask(taskData: CreateTaskDto): Promise<Task> {
    const { data } = await api.post<{ task: Task }>("/tasks", taskData);
    return data.task;
  },

  // Update task
  async updateTask(id: string, taskData: UpdateTaskDto): Promise<Task> {
    const { data } = await api.put<{ task: Task }>(`/tasks/${id}`, taskData);
    return data.task;
  },

  // Delete task
  async deleteTask(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },

  // Mark task as complete
  async completeTask(id: string): Promise<Task> {
    const { data } = await api.post<{ task: Task }>(`/tasks/${id}/complete`);
    return data.task;
  },

  // AI Prioritization
  async prioritizeTasks(taskIds: string[]): Promise<AIPrioritizeResponse> {
    const { data } = await api.post<AIPrioritizeResponse>("/ai/prioritize", {
      taskIds,
    });
    return data;
  },

  // AI Summary
  async getSummary(date?: string): Promise<{ summary: string }> {
    const { data } = await api.post<{ summary: string }>("/ai/summary", {
      date,
    });
    return data;
  },

  // Export tasks as CSV
  async exportTasks(): Promise<Blob> {
    const { data } = await api.post("/export/csv", null, {
      responseType: "blob",
    });
    return data;
  },
};
