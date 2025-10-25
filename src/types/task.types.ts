export type TaskStatus = "todo" | "in-progress" | "completed";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Task {
  id: string;
  userId: string; // This matches the transformed backend response
  projectId?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  labels: string[];
  dueDate?: string;
  scheduledDate?: string;
  estimatedMinutes?: number;
  isRecurring: boolean;
  recurrenceRule?: string;
  subtasks?: Subtask[];
  attachments?: Attachment[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Attachment {
  id: string;
  filename: string;
  url: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
  labels?: string[];
}

export interface UpdateTaskDto extends Partial<CreateTaskDto> {
  status?: TaskStatus;
}

export interface AIPrioritizeResponse {
  orderedTasks: Array<{
    title: string;
    reason: string;
  }>;
  summary: string;
}
