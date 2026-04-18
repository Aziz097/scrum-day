'use client';

import { useEffect, useState, useRef } from 'react';
import { ITask, CATEGORY_COLORS, Category } from '@/types';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimelineProps {
  tasks: ITask[];
  onTaskClick: (task: ITask) => void;
  onCompleteTask: (task: ITask) => void;
}

const HOUR_WIDTH = 80;
const TIMELINE_START = 0;
const TIMELINE_END = 24;

export default function Timeline({ tasks, onTaskClick, onCompleteTask }: TimelineProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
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
    const startMs = start.getTime();
    const endMs = end.getTime();
    const durationHours = (endMs - startMs) / (1000 * 60 * 60);
    return durationHours * HOUR_WIDTH;
  }

  function formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  function isCurrentTimeVisible(): boolean {
    const today = new Date();
    const taskDate = new Date(tasks[0]?.start_plan || today);
    return (
      taskDate.getDate() === today.getDate() &&
      taskDate.getMonth() === today.getMonth() &&
      taskDate.getFullYear() === today.getFullYear()
    );
  }

  const currentTimePosition = isCurrentTimeVisible() ? getTimePosition(currentTime) : -1;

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
      className="flex-1 overflow-x-auto overflow-y-hidden bg-base-50/50 backdrop-blur-xl relative snap-x snap-mandatory hide-scroll"
      style={{ scrollBehavior: 'smooth' }}
    >
      <div style={{ width: `${TIMELINE_END * HOUR_WIDTH}px`, minHeight: '100%' }}>
        {/* Header Ribbon : Timeline Hours */}
        <div className="sticky top-0 z-20 glass-panel border-b border-white/5 h-10 font-mono text-[10px] tracking-widest text-white/30 uppercase">
          <div className="flex h-full items-end pb-1 pb-2">
            {hours.map((h) => (
              <div
                key={h}
                className="flex-shrink-0 border-l border-white/10 pl-1.5 relative h-full flex flex-col justify-end"
                style={{ width: `${HOUR_WIDTH}px` }}
              >
                <span>{String(h).padStart(2, '0')}:00</span>
              </div>
            ))}
          </div>
        </div>

        {/* Current Time Scanning Line */}
        {currentTimePosition >= 0 && (
          <div
            className="absolute top-10 bottom-0 z-30 pointer-events-none"
            style={{ left: `${currentTimePosition}px` }}
          >
            {/* The vertical red laser */}
            <div className="w-[1px] h-full bg-accent-danger shadow-[0_0_10px_rgba(255,51,102,0.8)]" />
            
            {/* The time capsule */}
            <div className="absolute -top-[1.5rem] -translate-x-1/2 bg-accent-danger text-base-0 font-mono text-[9px] px-1.5 py-0.5 rounded font-bold shadow-[0_0_15px_rgba(255,51,102,0.6)]">
              {formatTime(currentTime)}
            </div>
          </div>
        )}

        {/* Categories Grid Rows */}
        <div className="pt-2 pb-24">
          {Object.entries(tasksByCategory).map(([category, categoryTasks], index) => {
            const hasActiveTasks = categoryTasks.some(t => t.status !== 'Done');
            if(!hasActiveTasks) return null;

            return (
              <div key={category} className="border-b border-white/5 relative group mb-2 mx-2">
                {/* Fixed Label Box */}
                <div className="sticky left-2 z-10 w-fit mt-2 mb-1">
                  <span
                    className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-sm border border-current text-white/80"
                    style={{ 
                      backgroundColor: `${CATEGORY_COLORS[category as Category]}20`,
                      borderColor: CATEGORY_COLORS[category as Category],
                      color: CATEGORY_COLORS[category as Category]
                    }}
                  >
                    [{category}]
                  </span>
                </div>

                <div className="relative h-[88px]">
                  {/* Vertical hour guidelines */}
                  <div className="absolute inset-0 flex pointer-events-none opacity-20">
                    {hours.map((h) => (
                      <div
                        key={h}
                        className="flex-shrink-0 border-l border-white/5 border-dashed"
                        style={{ width: `${HOUR_WIDTH}px` }}
                      />
                    ))}
                  </div>

                  {/* Task Blocks */}
                  {categoryTasks
                    .filter((t) => t.status !== 'Done')
                    .map((task, i) => {
                      const start = new Date(task.start_plan);
                      const end = new Date(task.end_plan);
                      const left = getTimePosition(start);
                      const width = getDurationWidth(start, end);
                      const isActive = task.status === 'In Progress';
                      const color = CATEGORY_COLORS[task.category as Category];
                      
                      return (
                        <motion.div
                          key={task._id}
                          layoutId={task._id}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          onClick={() => onTaskClick(task)}
                          className={cn(
                            "absolute top-2 h-16 rounded cursor-pointer overflow-hidden backdrop-blur-sm group/task",
                            "border",
                            isActive ? "shadow-[0_0_20px_rgba(0,0,0,0.5)] z-10" : ""
                          )}
                          style={{
                            left: `${left}px`,
                            width: `${Math.max(width, 40)}px`,
                            backgroundColor: isActive ? color : `${color}15`,
                            borderColor: isActive ? 'transparent' : `${color}40`,
                            color: isActive ? '#000' : color,
                          }}
                        >
                          {/* Inner glowing edge for active */}
                          {isActive && (
                            <div className="absolute inset-0 border-[2px] border-white/30 rounded mix-blend-overlay pointer-events-none" />
                          )}
                          {/* Progress stripes for active */}
                          {isActive && (
                            <div className="absolute inset-0 opacity-10 pointer-events-none" 
                                 style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000 0, #000 2px, transparent 2px, transparent 8px)' }} />
                          )}
                          
                          <div className="p-2 h-full flex flex-col justify-between relative z-10">
                            <div className="text-[13px] font-bold truncate tracking-tight uppercase">
                              {task.title}
                            </div>
                            <div className={cn(
                              "text-[9px] font-mono truncate",
                              isActive ? "text-black/70" : "text-white/40"
                            )}>
                              {formatTime(start)} — {formatTime(end)}
                            </div>
                          </div>

                          {isActive && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onCompleteTask(task);
                              }}
                              className="absolute top-2 right-2 w-6 h-6 bg-black/20 hover:bg-black/40 rounded flex items-center justify-center backdrop-blur text-white opacity-0 group-hover/task:opacity-100 transition-opacity"
                            >
                              <Check size={14} className="stroke-[3]" />
                            </button>
                          )}
                        </motion.div>
                      );
                    })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}