import { useState } from "react";
import { CheckCircle2, Circle, Clock, Tag, Trash2, Edit } from "lucide-react";
import type { Task } from "../../types/task.types";

interface TaskCardProps {
  task: Task;
  onComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({
  task,
  onComplete,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const priorityColors = {
    low: "bg-gray-100 text-gray-700",
    medium: "bg-blue-100 text-blue-700",
    high: "bg-orange-100 text-orange-700",
    urgent: "bg-red-100 text-red-700",
  };

  // Define which icon to show based on status
  const getStatusIcon = () => {
    switch (task.status) {
      case "completed":
        return CheckCircle2;
      case "in-progress":
        return Clock;
      default:
        return Circle;
    }
  };

  const StatusIcon = getStatusIcon();

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    setIsDeleting(true);
    try {
      await onDelete(task.id);
    } catch (error) {
      console.error("Failed to delete task:", error);
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "completed";

  return (
    <div
      className={`bg-white rounded-lg border p-4 hover:shadow-md transition-shadow ${
        isDeleting ? "opacity-50" : ""
      } ${task.status === "completed" ? "opacity-60" : ""}`}
    >
      <div className="flex items-start gap-3">
        {/* Status Icon */}
        <button
          onClick={() => onComplete(task.id)}
          className="mt-1 flex-shrink-0"
          disabled={task.status === "completed"}
        >
          <StatusIcon
            className={`w-5 h-5 transition-colors ${
              task.status === "completed"
                ? "text-green-500 fill-green-500"
                : "text-gray-400 hover:text-green-500"
            }`}
          />
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <h3
            className={`font-medium text-gray-900 mb-1 ${
              task.status === "completed" ? "line-through" : ""
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Metadata */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Priority Badge */}
            <span
              className={`px-2 py-1 rounded text-xs font-medium ${
                priorityColors[task.priority]
              }`}
            >
              {task.priority}
            </span>

            {/* Due Date */}
            {task.dueDate && (
              <span
                className={`flex items-center gap-1 text-xs ${
                  isOverdue ? "text-red-600 font-medium" : "text-gray-600"
                }`}
              >
                <Clock className="w-3 h-3" />
                {formatDate(task.dueDate)}
              </span>
            )}

            {/* Labels */}
            {task.labels && task.labels.length > 0 && (
              <div className="flex items-center gap-1">
                <Tag className="w-3 h-3 text-gray-400" />
                {task.labels.slice(0, 2).map((label, idx) => (
                  <span key={idx} className="text-xs text-gray-600">
                    {label}
                  </span>
                ))}
                {task.labels.length > 2 && (
                  <span className="text-xs text-gray-400">
                    +{task.labels.length - 2}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
            title="Edit task"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={handleDelete}
            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
            disabled={isDeleting}
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
