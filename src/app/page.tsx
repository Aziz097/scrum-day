'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, LayoutGrid, ChevronLeft, ChevronRight, Activity, Trash2, CheckCircle2 } from 'lucide-react';
import Timeline from '@/components/Timeline';
import TaskModal from '@/components/TaskModal';
import { ITask } from '@/types';
import { cn } from '@/lib/utils';

export default function Home() {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const res = await fetch(`/api/tasks?date=${dateStr}`);
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleSaveTask = async (taskData: Partial<ITask>) => {
    try {
      if (selectedTask) {
        await fetch(`/api/tasks/${selectedTask._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData),
        });
      } else {
        await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData),
        });
      }
      setIsModalOpen(false);
      setSelectedTask(null);
      fetchTasks();
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleCompleteTask = async (task: ITask) => {
    try {
      await fetch(`/api/tasks/${task._id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actual_end: new Date().toISOString() }),
      });
      fetchTasks();
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });
      setIsModalOpen(false);
      setSelectedTask(null);
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleTaskClick = (task: ITask) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: '2-digit',
    }).toUpperCase();
  };

  const completedTasks = tasks.filter(t => t.status === 'Done');

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-base-100">
      {/* Decorative Grid Lines */}
      <div className="pointer-events-none absolute inset-0 flex justify-between z-0 px-4 opacity-5">
        <div className="w-[1px] h-full bg-white" />
        <div className="w-[1px] h-full bg-white" />
        <div className="w-[1px] h-full bg-white" />
        <div className="w-[1px] h-full bg-white" />
      </div>

      <header className="z-10 bg-base-0/80 backdrop-blur-xl border-b border-white/10 px-4 py-4 pt-safe-top">
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Activity className="text-accent-primary animate-pulse-slow w-4 h-4" />
              <h1 className="text-xl font-bold uppercase tracking-widest text-white leading-none">
                SPRINT<span className="text-white/40">/FLOW</span>
              </h1>
            </div>
            <div className="text-[9px] font-mono text-accent-primary tracking-widest mt-1 ml-6 uppercase">
              Tactical Scheduler &middot; Node.JS
            </div>
          </div>
          
          <Link
            href="/history"
            className="flex items-center justify-center p-2 rounded bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-colors border border-white/5"
          >
            <LayoutGrid size={18} />
          </Link>
        </div>

        <div className="flex items-center justify-between font-mono">
          <button
            onClick={() => setSelectedDate(new Date(selectedDate.setDate(selectedDate.getDate() - 1)))}
            className="w-10 h-10 flex items-center justify-center rounded bg-white/5 border border-white/10 hover:bg-white/10 text-white/70"
          >
            <ChevronLeft size={16} />
          </button>
          
          <button
            onClick={() => setSelectedDate(new Date())}
            className="px-4 h-10 flex items-center justify-center rounded bg-accent-primary/10 border border-accent-primary/20 text-accent-primary font-bold text-xs tracking-widest hover:bg-accent-primary/20"
          >
            {formatDate(selectedDate)}
          </button>

          <button
            onClick={() => setSelectedDate(new Date(selectedDate.setDate(selectedDate.getDate() + 1)))}
            className="w-10 h-10 flex items-center justify-center rounded bg-white/5 border border-white/10 hover:bg-white/10 text-white/70"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col overflow-hidden relative z-10 pb-env-bottom">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 border-[3px] border-accent-primary/20 border-t-accent-primary rounded-full animate-spin" />
              <p className="font-mono text-xs text-accent-primary tracking-widest uppercase">Syncing</p>
            </div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 rounded bg-white/5 border border-white/10 flex items-center justify-center mb-6">
              <Activity className="w-8 h-8 text-white/30" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-wide">Area Clear</h2>
            <p className="font-mono text-xs text-white/40 mb-8 max-w-xs">
              NO DIRECTIVES FOUND FOR THE SELECTED TIMEFRAME. INITIALIZE A NEW PROTOCOL.
            </p>
            <button
              onClick={() => {
                setSelectedTask(null);
                setIsModalOpen(true);
              }}
              className="px-8 py-4 bg-white text-black font-bold text-xs tracking-widest rounded transition-all hover:bg-accent-primary hover:text-white uppercase"
            >
              Initialize Directive
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden flex flex-col">
            <Timeline
              tasks={tasks}
              onTaskClick={handleTaskClick}
              onCompleteTask={handleCompleteTask}
            />
            {/* Completed Tasks Quick Bar */}
            {completedTasks.length > 0 && (
              <div className="flex-none p-4 glass-panel border-t border-white/10 h-24 overflow-x-auto hide-scroll flex items-center gap-2">
                <div className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-accent-neon/10 border border-accent-neon/20 mr-2">
                  <CheckCircle2 size={16} className="text-accent-neon" />
                </div>
                {completedTasks.map(task => (
                  <div key={task._id} className="shrink-0 px-3 py-2 rounded bg-white/5 border border-white/5 flex flex-col justify-center max-w-[120px]">
                    <span className="text-[10px] uppercase font-bold text-white/70 truncate">{task.title}</span>
                    <span className="text-[8px] font-mono text-white/40">COMPLETED</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Futuristic FAB */}
      <div className="fixed bottom-safe right-4 z-30 mb-safe-bottom" style={{ paddingBottom: 'env(safe-area-inset-bottom, 24px)'}}>
        <button
          onClick={() => {
            setSelectedTask(null);
            setIsModalOpen(true);
          }}
          className="group relative flex items-center justify-center w-14 h-14 bg-accent-primary text-white rounded overflow-hidden shadow-[0_0_20px_rgba(94,106,210,0.4)]"
        >
          <div className="absolute inset-0 border border-white/40 opacity-0 group-hover:opacity-100 transition-opacity" />
          <Plus size={24} className="stroke-[3] relative z-10 group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTask(null);
        }}
        onSave={handleSaveTask}
        task={selectedTask}
      />

      {/* Delete task button layered over the modal if editing */}
      {selectedTask && isModalOpen && (
        <div className="fixed top-6 right-16 z-50">
          <button
            onClick={() => handleDeleteTask(selectedTask._id)}
            className="flex items-center gap-1 px-3 py-1.5 bg-accent-danger/20 hover:bg-accent-danger/40 border border-accent-danger text-accent-danger text-[10px] tracking-widest font-mono rounded"
          >
            <Trash2 size={14} />
            <span className="uppercase">PURGE</span>
          </button>
        </div>
      )}
    </div>
  );
}