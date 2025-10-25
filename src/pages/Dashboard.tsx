import { useState } from "react";
import { Plus, Sparkles, Loader2 } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import TaskCard from "../components/tasks/TaskCard";
import TaskModal from "../components/tasks/TaskModal";
import { useTasks } from "../hooks/useTasks";
import { useAI } from "../hooks/useAI";
import type { Task } from "../types/task.types";

export default function Dashboard() {
  const {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
  } = useTasks();
  const { prioritizeTasks, prioritizing } = useAI();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [aiResult, setAiResult] = useState<string | null>(null);

  // Handle task completion
  const handleComplete = async (id: string) => {
    try {
      await completeTask(id);
    } catch (error) {
      console.error("Failed to complete task:", error);
    }
  };

  // Handle task edit
  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  // Handle task delete
  const handleDelete = async (id: string) => {
    try {
      await deleteTask(id);
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  // Handle AI prioritization
  const handleAIPrioritize = async () => {
    if (!tasks || tasks.length === 0) {
      alert("No tasks to prioritize!");
      return;
    }

    const incompleteTasks = tasks.filter((t) => t.status !== "completed");
    if (incompleteTasks.length === 0) {
      alert("No incomplete tasks to prioritize!");
      return;
    }

    try {
      // ✅ Send actual MongoDB _id
      const result = await prioritizeTasks(incompleteTasks.map((t) => t._id));
      if (result) {
        setAiResult(result.summary);
        alert(
          `AI Prioritization:\n\n${result.summary}\n\nTop priority: ${result.orderedTasks[0]?.title}`
        );
      }
    } catch (error) {
      console.error("AI prioritization failed:", error);
      alert("Failed to prioritize tasks with AI");
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const totalTasks = tasks?.length ?? 0;
  const completedTasks =
    tasks?.filter((t) => t.status === "completed").length ?? 0;
  const todayTasks =
    tasks?.filter((t) => {
      if (!t.dueDate) return false;
      const today = new Date().toDateString();
      return new Date(t.dueDate).toDateString() === today;
    }).length ?? 0;

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">My Tasks</h2>
        <p className="text-gray-600">
          Organize your day with AI-powered insights
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg border p-6">
          <div className="text-2xl font-bold text-gray-900">{totalTasks}</div>
          <div className="text-sm text-gray-600">Total Tasks</div>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <div className="text-2xl font-bold text-green-600">
            {completedTasks}
          </div>
          <div className="text-sm text-gray-600">Completed</div>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <div className="text-2xl font-bold text-blue-600">{todayTasks}</div>
          <div className="text-sm text-gray-600">Due Today</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
        <button
          onClick={handleAIPrioritize}
          disabled={prioritizing || !tasks || tasks.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {prioritizing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          AI Prioritize
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : !tasks || tasks.length === 0 ? (
        /* Empty State */
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Plus className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl font-medium text-gray-900 mb-2">
            No tasks yet
          </h3>
          <p className="text-gray-600 mb-6">
            Create your first task to get started!
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Task
          </button>
        </div>
      ) : (
        /* Task List */
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={handleComplete}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        task={editingTask}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={createTask}
        onUpdate={updateTask}
      />
    </DashboardLayout>
  );
}
