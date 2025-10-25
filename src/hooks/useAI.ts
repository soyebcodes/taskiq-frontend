import { useState, useCallback } from "react";
import { taskService } from "../api/services/task.service";
import type { AIPrioritizeResponse } from "../types/task.types";
import type { ApiError } from "../types/api.types";

export function useAI() {
  const [prioritizing, setPrioritizing] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Prioritize tasks using AI
  const prioritizeTasks = useCallback(
    async (taskIds: string[]): Promise<AIPrioritizeResponse | null> => {
      setPrioritizing(true);
      setError(null);

      try {
        const result = await taskService.prioritizeTasks(taskIds);
        return result;
      } catch (err) {
        const apiError = err as ApiError;
        setError(apiError.message);
        throw new Error(apiError.message);
      } finally {
        setPrioritizing(false);
      }
    },
    []
  );

  // Get AI summary
  const getSummary = useCallback(
    async (date?: string): Promise<string | null> => {
      setSummarizing(true);
      setError(null);

      try {
        const result = await taskService.getSummary(date);
        return result.summary;
      } catch (err) {
        const apiError = err as ApiError;
        setError(apiError.message);
        throw new Error(apiError.message);
      } finally {
        setSummarizing(false);
      }
    },
    []
  );

  return {
    prioritizeTasks,
    getSummary,
    prioritizing,
    summarizing,
    error,
  };
}
