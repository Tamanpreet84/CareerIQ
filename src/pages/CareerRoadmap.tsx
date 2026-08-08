import React, { useEffect, useState } from 'react';
import { Map, CheckCircle2, Circle, Plus, Sparkles, Calendar, Layers, X } from 'lucide-react';
import { apiFetch } from '../services/api';

export const CareerRoadmap: React.FC = () => {
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // New Custom Task Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [taskMonth, setTaskMonth] = useState(1);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskCategory, setTaskCategory] = useState('Skill Building');

  const fetchRoadmap = async () => {
    try {
      const data = await apiFetch('/roadmap');
      setRoadmap(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleToggleTask = async (taskId: number, currentCompleted: boolean) => {
    try {
      const res = await apiFetch(`/roadmap/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ is_completed: !currentCompleted }),
      });
      // Optimistic update
      setRoadmap((prev: any) => ({
        ...prev,
        overall_progress: res.overall_progress,
        tasks: prev.tasks.map((t: any) => (t.id === taskId ? { ...t, is_completed: !currentCompleted } : t)),
      }));
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    try {
      await apiFetch('/roadmap/tasks', {
        method: 'POST',
        body: JSON.stringify({
          month_number: Number(taskMonth),
          title: taskTitle,
          description: taskDesc,
          category: taskCategory,
        }),
      });
      setShowAddModal(false);
      setTaskTitle('');
      setTaskDesc('');
      await fetchRoadmap();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-500">Generating Personalized Career Roadmap...</p>
      </div>
    );
  }

  const progressPct = roadmap?.overall_progress || 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Map className="w-7 h-7 text-brand-500" /> Interactive 6-Month Career Roadmap
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Personalized milestone track for: <span className="font-bold text-slate-900 dark:text-white">{roadmap?.target_role || 'Data Scientist'}</span>.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" /> Add Custom Task
        </button>
      </div>

      {/* Progress Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Overall Roadmap Progress</span>
          <span className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">{progressPct}% Completed</span>
        </div>

        <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-brand-500 to-emerald-500 h-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Milestone Month Cards */}
      <div className="space-y-6">
        {roadmap?.tasks?.map((t: any) => (
          <div
            key={t.id}
            className={`p-6 rounded-3xl border transition-all ${
              t.is_completed
                ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm'
            }`}
          >
            <div className="flex items-start gap-4">
              <button
                onClick={() => handleToggleTask(t.id, t.is_completed)}
                className="mt-0.5 text-slate-400 hover:text-brand-500 transition-colors shrink-0"
              >
                {t.is_completed ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                ) : (
                  <Circle className="w-6 h-6 text-slate-300 dark:text-slate-700" />
                )}
              </button>

              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
                      Month {t.month_number}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {t.category}
                    </span>
                  </div>
                  {t.is_completed && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Completed</span>
                  )}
                </div>

                <h3 className={`text-lg font-bold ${t.is_completed ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                  {t.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">{t.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Add Custom Milestone Task</h3>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Month</label>
                <select
                  value={taskMonth}
                  onChange={e => setTaskMonth(Number(e.target.value))}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  {[1, 2, 3, 4, 5, 6].map(m => <option key={m} value={m}>Month {m}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={e => setTaskTitle(e.target.value)}
                  placeholder="e.g. Build XGBoost Model API"
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  value={taskDesc}
                  onChange={e => setTaskDesc(e.target.value)}
                  placeholder="Details and milestone checklist..."
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm h-24"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-md"
              >
                Save Milestone Task
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
