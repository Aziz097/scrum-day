'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, LayoutGrid, ChevronLeft, ChevronRight, Target, Sparkles } from 'lucide-react';
import Timeline from '@/components/Timeline';
import TaskModal from '@/components/TaskModal';
import { ITask } from '@/types';
import { cn } from '@/lib/utils';

const itemVariants = {
  hidden:  { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

export default function Home() {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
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
      await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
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

  const navigateDate = (delta: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(d);
  };

  const isToday = (date: Date) => date.toDateString() === new Date().toDateString();

  const formatGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const formatDayNum = (date: Date) =>
    date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const completedCount = tasks.filter(t => t.status === 'Done').length;
  const totalCount = tasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const inProgressTask = tasks.find(t => t.status === 'In Progress');

  return (
    <div
      className="h-full flex flex-col relative overflow-hidden"
      style={{ background: 'var(--color-midnight-950)' }}
    >
      {/* Ambient BG */}
      <div className="grid-background" />
      <div
        className="glow-orb w-64 h-64 top-[-80px] left-[-40px] opacity-30"
        style={{ background: 'radial-gradient(circle, rgba(0,245,212,0.18) 0%, transparent 70%)' }}
      />
      <div
        className="glow-orb w-48 h-48 bottom-24 right-[-24px] opacity-20"
        style={{ background: 'radial-gradient(circle, rgba(182,109,255,0.2) 0%, transparent 70%)' }}
      />

      {/* ── Header ── */}
      <header className="relative z-10 px-5 pt-5 pb-3 flex-none">
        <motion.div initial="hidden" animate="visible" variants={itemVariants} className="flex items-start justify-between mb-4">
          {/* Brand + greeting */}
          <div>
            <p className="label-text mb-1" style={{ color: 'var(--color-neon-cyan)' }}>
              {formatGreeting()}
            </p>
            <h1
              className="display-heading"
              style={{ fontSize: '28px', color: 'var(--color-void-100)' }}
            >
              SPRINT<span style={{ color: 'var(--color-neon-cyan)' }}>/</span>
              <span style={{ color: 'var(--color-void-400)' }}>FLOW</span>
            </h1>
          </div>

          {/* Nav icons */}
          <div className="flex items-center gap-2 pt-1">
            <Link
              href="/history"
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <LayoutGrid size={17} style={{ color: 'var(--color-void-300)' }} />
            </Link>
          </div>
        </motion.div>

        {/* Date picker */}
        <motion.div initial="hidden" animate="visible" variants={itemVariants} style={{ transitionDelay: '60ms' }} className="flex items-center gap-2 mb-4">
          <button
            onClick={() => navigateDate(-1)}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all active:scale-95"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: 'var(--color-void-400)',
            }}
          >
            <ChevronLeft size={16} />
          </button>

          <button
            onClick={() => setSelectedDate(new Date())}
            className={cn(
              'flex-1 h-9 rounded-lg font-mono font-bold text-[11px] tracking-wider transition-all active:scale-[0.98] uppercase',
            )}
            style={isToday(selectedDate) ? {
              background: 'var(--color-neon-cyan)',
              color: 'var(--color-midnight-950)',
              boxShadow: '0 0 20px rgba(0,245,212,0.35)',
            } : {
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: 'var(--color-void-200)',
            }}
          >
            {formatDate(selectedDate)}
            {isToday(selectedDate) && <span className="ml-1.5 opacity-70">●</span>}
          </button>

          <button
            onClick={() => navigateDate(1)}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all active:scale-95"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: 'var(--color-void-400)',
            }}
          >
            <ChevronRight size={16} />
          </button>
        </motion.div>

        {/* Progress strip */}
        <AnimatePresence>
          {!isLoading && totalCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3"
            >
              <div className="progress-track flex-1">
                <div
                  className="progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="font-mono font-bold shrink-0" style={{ fontSize: '10px', color: 'var(--color-void-400)', letterSpacing: '0.05em' }}>
                <span style={{ color: completedCount > 0 ? 'var(--color-neon-lime)' : 'var(--color-void-400)' }}>
                  {completedCount}
                </span>
                /{totalCount}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active task banner */}
        <AnimatePresence>
          {inProgressTask && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden"
            >
              <div
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl"
                style={{
                  background: 'rgba(0,245,212,0.07)',
                  border: '1px solid rgba(0,245,212,0.2)',
                }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    background: 'var(--color-neon-cyan)',
                    boxShadow: '0 0 8px var(--color-neon-cyan)',
                    animation: 'pulseGlow 2s ease-in-out infinite',
                  }}
                />
                <span className="flex-1 text-xs font-medium truncate" style={{ color: 'var(--color-void-100)' }}>
                  {inProgressTask.title}
                </span>
                <span className="label-text shrink-0" style={{ color: 'var(--color-neon-cyan)' }}>
                  In Progress
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Divider */}
      <div
        className="mx-5 flex-none"
        style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)' }}
      />

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10">
        {isLoading ? (
          <motion.div
            initial="hidden" animate="visible" variants={itemVariants}
            className="flex-1 flex flex-col items-center justify-center gap-4"
          >
            <div
              className="w-14 h-14 rounded-2xl shimmer flex items-center justify-center"
              style={{ border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <Sparkles size={20} style={{ color: 'var(--color-neon-cyan)', opacity: 0.7 }} />
            </div>
            <p className="label-text" style={{ color: 'var(--color-void-500)' }}>Syncing</p>
          </motion.div>
        ) : tasks.length === 0 ? (
          <motion.div
            initial="hidden" animate="visible" variants={itemVariants}
            className="flex-1 flex flex-col items-center justify-center text-center px-8"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="w-24 h-24 rounded-2xl mb-6 flex items-center justify-center"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <Target size={32} style={{ color: 'var(--color-void-500)' }} />
            </motion.div>
            <h2
              className="display-heading mb-2"
              style={{ fontSize: '22px', color: 'var(--color-void-100)' }}
            >
              Clear Schedule
            </h2>
            <p className="mb-7 max-w-xs text-sm leading-relaxed" style={{ color: 'var(--color-void-400)' }}>
              {isToday(selectedDate)
                ? 'Your day is open. Plan it before it plans you.'
                : `Nothing scheduled for ${formatDayNum(selectedDate)}.`}
            </p>
            <button
              onClick={() => { setSelectedTask(null); setIsModalOpen(true); }}
              className="neon-button px-8 py-3 rounded-xl text-xs"
            >
              + Add Task
            </button>
          </motion.div>
        ) : (
          <motion.div initial="hidden" animate="visible" variants={itemVariants} className="flex-1 overflow-hidden">
            <Timeline
              tasks={tasks}
              onTaskClick={handleTaskClick}
              onCompleteTask={handleCompleteTask}
            />
          </motion.div>
        )}
      </main>

      {/* ── FAB ── */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.35, ease: 'easeOut' }}
        onClick={() => { setSelectedTask(null); setIsModalOpen(true); }}
        className="fab"
        whileTap={{ scale: 0.93 }}
      >
        <Plus size={22} strokeWidth={2.5} />
      </motion.button>

      {/* Task modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedTask(null); }}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
        task={selectedTask}
      />

      {/* Delete button when editing */}
      <AnimatePresence>
        {selectedTask && isModalOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed top-5 right-5 z-50"
          >
            <button
              onClick={() => handleDeleteTask(selectedTask._id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-bold transition-all"
              style={{
                background: 'rgba(255, 45, 120, 0.1)',
                border: '1px solid rgba(255, 45, 120, 0.3)',
                color: 'var(--color-neon-magenta)',
              }}
            >
              Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
