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
      setTasks(data);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      console.error("Failed to fetch tasks:", apiError);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Auto-fetch on mount if enabled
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
        setTasks((prev) => [newTask, ...prev]);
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
          prev.map((task) => (task.id === id ? updatedTask : task))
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
      setTasks((prev) => prev.filter((task) => task.id !== id));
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
        prev.map((task) => (task.id === id ? completedTask : task))
      );
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      throw new Error(apiError.message);
    }
  }, []);

  // Refresh tasks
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
