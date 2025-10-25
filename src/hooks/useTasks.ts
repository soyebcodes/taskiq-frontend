import { useState, useEffect, useCallback } from "react";
import { taskService } from "../api/services/task.service";
import type { Task, CreateTaskDto, UpdateTaskDto } from "../types/task.types";
import type { ApiError } from "../types/api.types";

interface UseTasksOptions {
  autoFetch?: boolean;
  filters?: {
    status?: string;
    priority?: string;
    labels?: string[];
  };
}

export function useTasks(options: UseTasksOptions = {}) {
  const { autoFetch = true, filters } = options;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await taskService.getTasks(filters);

      // ✅ Normalize MongoDB _id to frontend id
      const normalized = Array.isArray(data)
        ? data.map((t: any) => ({
            ...t,
            id: t._id, // For frontend use
          }))
        : [];

      setTasks(normalized);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      console.error("Failed to fetch tasks:", apiError);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (autoFetch) {
      fetchTasks();
    }
  }, [autoFetch, fetchTasks]);

  // Create task
  const createTask = useCallback(
    async (taskData: CreateTaskDto): Promise<Task | null> => {
      try {
        const newTask = await taskService.createTask(taskData);
        setTasks((prev) =>
          Array.isArray(prev) ? [newTask, ...prev] : [newTask]
        );
        return newTask;
      } catch (err) {
        const apiError = err as ApiError;
        setError(apiError.message);
        throw new Error(apiError.message);
      }
    },
    []
  );

  // Update task
  const updateTask = useCallback(
    async (id: string, taskData: UpdateTaskDto): Promise<Task | null> => {
      try {
        const updatedTask = await taskService.updateTask(id, taskData);
        setTasks((prev) =>
          Array.isArray(prev)
            ? prev.map((task) => (task.id === id ? updatedTask : task))
            : [updatedTask]
        );
        return updatedTask;
      } catch (err) {
        const apiError = err as ApiError;
        setError(apiError.message);
        throw new Error(apiError.message);
      }
    },
    []
  );

  // Delete task
  const deleteTask = useCallback(async (id: string): Promise<void> => {
    try {
      await taskService.deleteTask(id);
      setTasks((prev) =>
        Array.isArray(prev) ? prev.filter((task) => task.id !== id) : []
      );
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      throw new Error(apiError.message);
    }
  }, []);

  // Complete task
  const completeTask = useCallback(async (id: string): Promise<void> => {
    try {
      const completedTask = await taskService.completeTask(id);
      setTasks((prev) =>
        Array.isArray(prev)
          ? prev.map((task) => (task.id === id ? completedTask : task))
          : [completedTask]
      );
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      throw new Error(apiError.message);
    }
  }, []);

  const refreshTasks = useCallback(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    refreshTasks,
  };
}
