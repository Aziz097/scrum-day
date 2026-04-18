'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, List, BarChart3, CheckCircle, Calendar, Clock, TrendingUp, Flame } from 'lucide-react';
import { ITask, CATEGORY_COLORS, Category } from '@/types';

interface DailyStats {
  date: string;
  completed: number;
  delay: number;
}

const fadeUp = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

const slideIn = {
  hidden:  { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
};

export default function HistoryPage() {
  const [tasks, setTasks]           = useState<ITask[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [viewMode, setViewMode]     = useState<'list' | 'stats'>('list');

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/tasks?status=Done');
      const data = await res.json();
      setTasks(data.tasks || []);

      const statsMap = new Map<string, DailyStats>();
      data.tasks?.forEach((task: ITask) => {
        const dateKey = new Date(task.start_plan).toISOString().split('T')[0];
        const existing = statsMap.get(dateKey) ?? { date: dateKey, completed: 0, delay: 0 };
        existing.completed += 1;
        if (task.actual_end && task.end_plan) {
          const delay = new Date(task.actual_end).getTime() - new Date(task.end_plan).getTime();
          existing.delay += delay > 0 ? delay / (1000 * 60) : 0;
        }
        statsMap.set(dateKey, existing);
      });
      setDailyStats(Array.from(statsMap.values()).sort((a, b) => b.date.localeCompare(a.date)));
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const formatDuration = (minutes: number) => {
    if (minutes < 1)  return 'On time';
    if (minutes < 60) return `+${Math.round(minutes)}m`;
    return `+${Math.floor(minutes / 60)}h ${Math.round(minutes % 60)}m`;
  };

  const maxCompleted = Math.max(...dailyStats.map(s => s.completed), 1);
  const totalCompleted = dailyStats.reduce((sum, s) => sum + s.completed, 0);
  const avgDelay = dailyStats.length > 0
    ? dailyStats.reduce((sum, s) => sum + s.delay, 0) / dailyStats.length
    : 0;

  const categoryBreakdown = tasks.reduce((acc, task) => {
    acc[task.category] = (acc[task.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const surfaceStyle = {
    background: 'rgba(15, 15, 24, 0.75)',
    backdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '16px',
  };

  return (
    <div
      className="h-full flex flex-col relative overflow-hidden"
      style={{ background: 'var(--color-midnight-950)' }}
    >
      <div className="grid-background" />
      <div
        className="glow-orb w-56 h-56 opacity-25"
        style={{
          top: '-60px', right: '-40px',
          background: 'radial-gradient(circle, rgba(255,45,120,0.2) 0%, transparent 70%)',
        }}
      />

      {/* ── Header ── */}
      <header className="relative z-10 px-5 pt-5 pb-4 flex-none">
        <motion.div
          initial="hidden" animate="visible" variants={fadeUp}
          className="flex items-center justify-between mb-1"
        >
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-95"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <ArrowLeft size={16} style={{ color: 'var(--color-void-300)' }} />
            </Link>
            <div>
              <p className="label-text mb-0.5" style={{ color: 'var(--color-neon-magenta)' }}>
                Archive
              </p>
              <h1
                className="display-heading"
                style={{ fontSize: '24px', color: 'var(--color-void-100)', lineHeight: 1.1 }}
              >
                Task <span style={{ color: 'var(--color-neon-magenta)' }}>History</span>
              </h1>
            </div>
          </div>

          {/* View toggle */}
          <div
            className="flex gap-1 p-1 rounded-xl"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
            }}
          >
            <button
              onClick={() => setViewMode('list')}
              className="px-3 py-2 rounded-lg transition-all"
              style={viewMode === 'list' ? {
                background: 'var(--color-neon-magenta)',
                color: '#fff',
              } : { color: 'var(--color-void-400)' }}
            >
              <List size={15} />
            </button>
            <button
              onClick={() => setViewMode('stats')}
              className="px-3 py-2 rounded-lg transition-all"
              style={viewMode === 'stats' ? {
                background: 'var(--color-neon-magenta)',
                color: '#fff',
              } : { color: 'var(--color-void-400)' }}
            >
              <BarChart3 size={15} />
            </button>
          </div>
        </motion.div>
      </header>

      {/* Divider */}
      <div
        className="mx-5 flex-none"
        style={{
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)',
          marginBottom: '16px',
        }}
      />

      {/* ── Content ── */}
      <main className="flex-1 overflow-y-auto relative z-10 px-5 pb-10 hide-scrollbar">
        {isLoading ? (
          <motion.div
            initial="hidden" animate="visible" variants={fadeUp}
            className="flex flex-col items-center justify-center py-20"
          >
            <div
              className="w-12 h-12 rounded-2xl shimmer mb-4"
              style={{ border: '1px solid rgba(255,255,255,0.08)' }}
            />
            <p className="label-text" style={{ color: 'var(--color-void-500)' }}>Loading</p>
          </motion.div>
        ) : viewMode === 'list' ? (
          tasks.length === 0 ? (
            <motion.div
              initial="hidden" animate="visible" variants={fadeUp}
              className="flex flex-col items-center justify-center text-center py-20"
            >
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <CheckCircle size={28} style={{ color: 'var(--color-void-500)' }} />
              </div>
              <h2 className="display-heading mb-2" style={{ fontSize: '20px', color: 'var(--color-void-100)' }}>
                No History Yet
              </h2>
              <p className="text-sm max-w-xs leading-relaxed" style={{ color: 'var(--color-void-400)' }}>
                Complete tasks from your daily schedule to archive them here.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-2.5">
              {tasks.map((task, index) => {
                const catColor = CATEGORY_COLORS[task.category as Category] ?? '#6C6C80';
                const isDelayed = task.actual_end && new Date(task.actual_end) > new Date(task.end_plan);
                return (
                  <motion.div
                    key={task._id}
                    initial="hidden"
                    animate="visible"
                    variants={slideIn}
                    transition={{ delay: index * 0.04 }}
                    className="rounded-2xl p-4 overflow-hidden"
                    style={{ ...surfaceStyle, borderLeft: `3px solid ${catColor}55` }}
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="category-tag"
                          style={{
                            backgroundColor: `${catColor}18`,
                            color: catColor,
                            border: `1px solid ${catColor}35`,
                          }}
                        >
                          {task.category}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--color-void-500)' }}>
                          {formatDate(task.start_plan)}
                        </span>
                      </div>
                      <div
                        className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ background: 'rgba(168,255,62,0.12)', border: '1px solid rgba(168,255,62,0.25)' }}
                      >
                        <CheckCircle size={13} style={{ color: 'var(--color-neon-lime)' }} />
                      </div>
                    </div>

                    <h3 className="font-medium mb-2.5 leading-snug" style={{ color: 'var(--color-void-100)', fontSize: '14px' }}>
                      {task.title}
                    </h3>

                    {task.description.length > 0 && (
                      <ul className="space-y-1 mb-3">
                        {task.description.slice(0, 3).map((item, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--color-neon-lime)', opacity: 0.5 }} />
                            <span className="text-xs truncate" style={{ color: 'var(--color-void-400)' }}>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex items-center gap-3 pt-2.5 text-xs" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <div className="flex items-center gap-1" style={{ color: 'var(--color-void-500)' }}>
                        <Clock size={11} />
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}>
                          {new Date(task.start_plan).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          {' – '}
                          {new Date(task.end_plan).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {task.actual_end && (
                        <div className="ml-auto flex items-center gap-1" style={{ color: isDelayed ? 'var(--color-neon-orange)' : 'var(--color-neon-lime)' }}>
                          <CheckCircle size={11} />
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}>
                            {new Date(task.actual_end).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )
        ) : (
          /* ── Stats view ── */
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <motion.div initial="hidden" animate="visible" variants={fadeUp} className="rounded-2xl p-4" style={surfaceStyle}>
                <div className="flex items-center gap-1.5 mb-3">
                  <TrendingUp size={13} style={{ color: 'var(--color-neon-magenta)' }} />
                  <span className="label-text" style={{ color: 'var(--color-void-400)' }}>Total Done</span>
                </div>
                <div className="data-value" style={{ fontSize: '36px', color: 'var(--color-void-100)', letterSpacing: '-0.04em' }}>
                  {totalCompleted}
                </div>
                <div className="label-text mt-1" style={{ color: 'var(--color-void-500)' }}>tasks</div>
              </motion.div>

              <motion.div initial="hidden" animate="visible" variants={fadeUp} className="rounded-2xl p-4" style={{ ...surfaceStyle, transitionDelay: '60ms' }}>
                <div className="flex items-center gap-1.5 mb-3">
                  <Clock size={13} style={{ color: 'var(--color-neon-yellow)' }} />
                  <span className="label-text" style={{ color: 'var(--color-void-400)' }}>Avg Delay</span>
                </div>
                <div
                  className="data-value"
                  style={{
                    fontSize: avgDelay < 1 ? '28px' : '36px',
                    color: avgDelay < 1 ? 'var(--color-neon-lime)' : 'var(--color-neon-yellow)',
                    letterSpacing: '-0.04em',
                  }}
                >
                  {formatDuration(avgDelay)}
                </div>
                <div className="label-text mt-1" style={{ color: 'var(--color-void-500)' }}>per day</div>
              </motion.div>
            </div>

            <motion.div initial="hidden" animate="visible" variants={fadeUp} className="rounded-2xl p-4" style={{ ...surfaceStyle, transitionDelay: '100ms' }}>
              <div className="flex items-center gap-2 mb-4">
                <Calendar size={14} style={{ color: 'var(--color-neon-cyan)' }} />
                <span className="label-text" style={{ color: 'var(--color-neon-cyan)' }}>Tasks / Day (last 7)</span>
              </div>
              <div className="flex items-end gap-2 h-28">
                {dailyStats.slice(0, 7).reverse().map((stat, index) => {
                  const heightPct = (stat.completed / maxCompleted) * 100;
                  const isToday = stat.date === new Date().toISOString().split('T')[0];
                  return (
                    <div key={stat.date} className="flex-1 flex flex-col items-center gap-1.5">
                      <span className="font-mono font-bold" style={{ fontSize: '9px', color: isToday ? 'var(--color-neon-cyan)' : 'var(--color-void-500)' }}>
                        {stat.completed}
                      </span>
                      <div className="w-full flex-1 flex items-end">
                        <motion.div
                          className="w-full rounded-t-md"
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.max(heightPct, 6)}%` }}
                          transition={{ duration: 0.5, delay: index * 0.07, ease: 'easeOut' }}
                          style={{
                            background: isToday
                              ? 'linear-gradient(to top, var(--color-neon-cyan), rgba(0,245,212,0.4))'
                              : 'linear-gradient(to top, rgba(108,108,128,0.5), rgba(108,108,128,0.2))',
                            boxShadow: isToday ? '0 0 8px rgba(0,245,212,0.4)' : 'none',
                            minHeight: '4px',
                          }}
                        />
                      </div>
                      <span className="font-mono" style={{ fontSize: '8px', letterSpacing: '0.05em', color: isToday ? 'var(--color-neon-cyan)' : 'var(--color-void-500)' }}>
                        {new Date(stat.date).toLocaleDateString('en-US', { weekday: 'narrow' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            <motion.div initial="hidden" animate="visible" variants={fadeUp} className="rounded-2xl p-4" style={{ ...surfaceStyle, transitionDelay: '140ms' }}>
              <div className="flex items-center gap-2 mb-4">
                <Flame size={14} style={{ color: 'var(--color-neon-orange)' }} />
                <span className="label-text" style={{ color: 'var(--color-neon-orange)' }}>Category Breakdown</span>
              </div>
              <div className="space-y-3">
                {Object.entries(categoryBreakdown)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, count], index) => {
                    const pct = tasks.length > 0 ? (count / tasks.length) * 100 : 0;
                    const color = CATEGORY_COLORS[cat as Category] ?? '#6C6C80';
                    return (
                      <motion.div
                        key={cat}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.14 + index * 0.08 }}
                        className="flex items-center gap-3"
                      >
                        <div className="flex items-center gap-1.5 w-20 shrink-0">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                          <span className="truncate" style={{ fontSize: '11px', color: 'var(--color-void-300)', fontFamily: 'var(--font-mono)' }}>
                            {cat}
                          </span>
                        </div>
                        <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.6, delay: 0.14 + index * 0.08, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{ background: `linear-gradient(90deg, ${color}, ${color}88)`, boxShadow: `0 0 6px ${color}44` }}
                          />
                        </div>
                        <span className="w-5 text-right font-mono font-bold shrink-0" style={{ fontSize: '11px', color }}>
                          {count}
                        </span>
                      </motion.div>
                    );
                  })}
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </div>
  );
}
