'use client';

import { useEffect, useState, useRef } from 'react';
import { ITask, CATEGORY_COLORS, Category } from '@/types';
import { motion } from 'framer-motion';
import { Check, Zap, Clock3 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimelineProps {
  tasks: ITask[];
  onTaskClick: (task: ITask) => void;
  onCompleteTask: (task: ITask) => void;
}

const HOUR_WIDTH = 80;
const TIMELINE_START = 0;
const TIMELINE_END = 24;

const CATEGORY_ICONS: Record<string, string> = {
  Work:     '💼',
  Personal: '✨',
  Health:   '💪',
  Learning: '🧠',
  Shopping: '🛒',
  Meeting:  '🗣️',
};

export default function Timeline({ tasks, onTaskClick, onCompleteTask }: TimelineProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      const now = new Date();
      const currentHour = now.getHours() + now.getMinutes() / 60;
      const scrollPosition = (currentHour * HOUR_WIDTH) - window.innerWidth / 3;
      containerRef.current.scrollLeft = Math.max(0, scrollPosition);
    }
  }, []);

  function getTimePosition(date: Date): number {
    const hours = date.getHours() + date.getMinutes() / 60;
    return (hours - TIMELINE_START) * HOUR_WIDTH;
  }

  function getDurationWidth(start: Date, end: Date): number {
    const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    return durationHours * HOUR_WIDTH;
  }

  function formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  function isShowingToday(): boolean {
    if (!tasks.length) return false;
    const today = new Date();
    const taskDate = new Date(tasks[0].start_plan);
    return (
      taskDate.getDate() === today.getDate() &&
      taskDate.getMonth() === today.getMonth() &&
      taskDate.getFullYear() === today.getFullYear()
    );
  }

  const currentTimePosition = isShowingToday() ? getTimePosition(currentTime) : -1;

  const tasksByCategory = tasks.reduce((acc, task) => {
    const cat = task.category as Category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(task);
    return acc;
  }, {} as Record<string, ITask[]>);

  const hours = Array.from({ length: TIMELINE_END - TIMELINE_START + 1 }, (_, i) => i);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-x-auto overflow-y-auto relative"
      style={{ scrollBehavior: 'smooth' }}
    >
      <div style={{ width: `${TIMELINE_END * HOUR_WIDTH}px`, minHeight: '100%' }}>

        {/* Hour ruler */}
        <div className="sticky top-0 z-20 backdrop-blur-xl border-b h-11 font-mono text-[10px]"
          style={{
            background: 'rgba(7, 7, 13, 0.92)',
            borderColor: 'rgba(255,255,255,0.07)',
          }}
        >
          <div className="flex h-full items-end pb-1.5">
            {hours.map((h) => (
              <div
                key={h}
                className="flex-shrink-0 relative h-full flex flex-col justify-end pl-2"
                style={{ width: `${HOUR_WIDTH}px` }}
              >
                <div
                  className="absolute left-0 top-0 bottom-0 w-px"
                  style={{ background: 'rgba(255,255,255,0.06)' }}
                />
                <span
                  className="font-mono font-bold"
                  style={{
                    color: h === currentTime.getHours() && isShowingToday()
                      ? 'var(--color-neon-cyan)'
                      : 'var(--color-void-500)',
                    fontSize: '9px',
                    letterSpacing: '0.05em',
                  }}
                >
                  {h === 0 ? '12AM' : h === 12 ? '12PM' : h > 12 ? `${h - 12}PM` : `${h}AM`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Current time needle */}
        {currentTimePosition >= 0 && (
          <div
            className="absolute z-30 pointer-events-none"
            style={{ left: `${currentTimePosition}px`, top: '44px', bottom: 0 }}
          >
            {/* Glow line */}
            <div
              className="w-px h-full"
              style={{
                background: 'linear-gradient(to bottom, var(--color-neon-cyan), rgba(0,245,212,0.1))',
                boxShadow: '0 0 8px rgba(0,245,212,0.7)',
              }}
            />
            {/* Time chip */}
            <div
              className="absolute -top-1 -translate-x-1/2 flex items-center gap-1 px-2 py-0.5 rounded-md"
              style={{
                background: 'var(--color-neon-cyan)',
                color: 'var(--color-midnight-950)',
              }}
            >
              <Clock3 size={8} strokeWidth={3} />
              <span className="font-mono font-bold" style={{ fontSize: '9px', letterSpacing: '0.05em' }}>
                {formatTime(currentTime)}
              </span>
            </div>
            {/* Pulse dot */}
            <div
              className="absolute -top-1.5 -translate-x-1/2 w-2.5 h-2.5 rounded-full"
              style={{ background: 'var(--color-neon-cyan)', boxShadow: '0 0 12px var(--color-neon-cyan)' }}
            />
          </div>
        )}

        {/* Category rows */}
        <div className="pt-3 pb-28 space-y-1 px-3">
          {Object.entries(tasksByCategory).map(([category, categoryTasks], rowIndex) => {
            const activeTasks = categoryTasks.filter(t => t.status !== 'Done');
            if (!activeTasks.length) return null;

            const color = CATEGORY_COLORS[category as Category] ?? '#6C6C80';
            const icon = CATEGORY_ICONS[category] ?? '•';

            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: rowIndex * 0.07 }}
                className="relative"
              >
                {/* Category label */}
                <div className="sticky left-3 z-10 w-fit mb-1.5">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[9px] font-mono font-bold uppercase tracking-widest"
                    style={{
                      backgroundColor: `${color}18`,
                      color: color,
                      border: `1px solid ${color}35`,
                    }}
                  >
                    <span style={{ fontSize: '11px', lineHeight: 1 }}>{icon}</span>
                    {category}
                  </span>
                </div>

                {/* Track */}
                <div
                  className="relative h-[72px] rounded-xl overflow-hidden"
                  style={{
                    background: `linear-gradient(180deg, rgba(255,255,255,0.025) 0%, rgba(0,0,0,0.2) 100%)`,
                    border: `1px solid rgba(255,255,255,0.05)`,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.04)`,
                  }}
                >
                  {/* Subtle hour grid inside track */}
                  <div className="absolute inset-0 flex pointer-events-none">
                    {hours.map((h) => (
                      <div
                        key={h}
                        className="flex-shrink-0 border-l"
                        style={{
                          width: `${HOUR_WIDTH}px`,
                          borderColor: 'rgba(255,255,255,0.03)',
                        }}
                      />
                    ))}
                  </div>

                  {/* Task blocks */}
                  {activeTasks.map((task) => {
                    const start = new Date(task.start_plan);
                    const end = new Date(task.end_plan);
                    const left = getTimePosition(start);
                    const width = Math.max(getDurationWidth(start, end), 64);
                    const isActive = task.status === 'In Progress';
                    const isNotStarted = task.status === 'Not Started';

                    return (
                      <motion.button
                        key={task._id}
                        layoutId={task._id}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                        onClick={() => onTaskClick(task)}
                        className={cn(
                          'absolute top-2 bottom-2 rounded-lg text-left overflow-hidden',
                          'flex flex-col justify-center px-3',
                          'transition-all duration-200 active:scale-[0.98]',
                        )}
                        style={{
                          left: `${left}px`,
                          width: `${width}px`,
                          ...(isActive ? {
                            background: `linear-gradient(135deg, ${color}CC 0%, ${color}99 100%)`,
                            border: `1px solid ${color}`,
                            boxShadow: `0 0 16px ${color}55, inset 0 1px 0 rgba(255,255,255,0.2)`,
                          } : {
                            background: `linear-gradient(135deg, ${color}18 0%, ${color}08 100%)`,
                            border: `1px solid ${color}35`,
                            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.04)`,
                          }),
                        }}
                      >
                        {/* Active pulse stripe */}
                        {isActive && (
                          <div
                            className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg"
                            style={{ background: 'rgba(255,255,255,0.5)' }}
                          />
                        )}

                        {/* Content */}
                        <div
                          className="font-medium truncate pr-6 leading-tight"
                          style={{
                            fontSize: '12px',
                            color: isActive ? '#fff' : 'var(--color-void-100)',
                          }}
                        >
                          {task.title}
                        </div>
                        <div
                          className="font-mono truncate mt-0.5"
                          style={{
                            fontSize: '9px',
                            letterSpacing: '0.05em',
                            color: isActive ? 'rgba(255,255,255,0.65)' : 'var(--color-void-400)',
                          }}
                        >
                          {formatTime(start)}–{formatTime(end)}
                        </div>

                        {/* Status badge */}
                        {isNotStarted && (
                          <div
                            className="absolute top-1.5 right-1.5 flex items-center justify-center w-5 h-5 rounded"
                            style={{
                              background: `${color}22`,
                              border: `1px solid ${color}44`,
                            }}
                          >
                            <Zap size={10} style={{ color }} />
                          </div>
                        )}

                        {/* Complete button */}
                        {isActive && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onCompleteTask(task);
                            }}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center justify-center w-7 h-7 rounded-md transition-all active:scale-95"
                            style={{
                              background: 'rgba(255,255,255,0.18)',
                              border: '1px solid rgba(255,255,255,0.25)',
                            }}
                          >
                            <Check size={14} color="white" strokeWidth={2.5} />
                          </button>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
