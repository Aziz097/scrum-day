'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ITask, CATEGORY_COLORS, Category } from '@/types';

interface DailyStats {
  date: string;
  completed: number;
  total: number;
  delay: number;
}

export default function HistoryPage() {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'stats'>('list');

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/tasks?status=Done');
      const data = await res.json();
      setTasks(data.tasks || []);
      
      const statsMap = new Map<string, DailyStats>();
      data.tasks?.forEach((task: ITask) => {
        const dateKey = new Date(task.start_plan).toISOString().split('T')[0];
        const existing = statsMap.get(dateKey) || { date: dateKey, completed: 0, total: 0, delay: 0 };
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

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${Math.round(minutes)}m`;
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const getMaxCompleted = () => {
    return Math.max(...dailyStats.map(s => s.completed), 1);
  };

  return (
    <div className="h-full flex flex-col">
      <header className="flex-shrink-0 bg-slate-800 border-b border-slate-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 -ml-2 hover:bg-slate-700 rounded-lg">
              <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-lg font-bold text-slate-50">History</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-sm rounded-lg ${
                viewMode === 'list' 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('stats')}
              className={`px-3 py-1.5 text-sm rounded-lg ${
                viewMode === 'stats' 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Stats
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : viewMode === 'list' ? (
          tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12">
              <svg className="w-16 h-16 text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h2 className="text-lg font-medium text-slate-300 mb-2">No completed tasks</h2>
              <p className="text-sm text-slate-500">
                Complete some tasks to see them here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task._id}
                  className="bg-slate-800 rounded-xl p-4 border border-slate-700"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-medium px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: CATEGORY_COLORS[task.category as Category] }}
                      >
                        {task.category}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatDate(task.start_plan)}
                      </span>
                    </div>
                    <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-medium text-slate-50 mb-2">{task.title}</h3>
                  {task.description.length > 0 && (
                    <ul className="text-sm text-slate-400 space-y-1">
                      {task.description.slice(0, 3).map((item, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                    <span>
                      Planned: {new Date(task.start_plan).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {new Date(task.end_plan).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {task.actual_end && (
                      <span className="text-green-500">
                        Done: {new Date(task.actual_end).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-6">
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h2 className="text-sm font-medium text-slate-400 mb-4">Tasks Completed (7 days)</h2>
              <div className="flex items-end gap-1 h-32">
                {dailyStats.slice(0, 7).reverse().map((stat) => (
                  <div key={stat.date} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full bg-indigo-500 rounded-t-md"
                      style={{ height: `${(stat.completed / getMaxCompleted()) * 100}%` }}
                    />
                    <span className="text-xs text-slate-500 transform -rotate-45 origin-left whitespace-nowrap">
                      {new Date(stat.date).getDate()}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-xs text-slate-500">
                <span>7 days ago</span>
                <span>Today</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <div className="text-2xl font-bold text-slate-50">
                  {dailyStats.reduce((sum, s) => sum + s.completed, 0)}
                </div>
                <div className="text-sm text-slate-400">Total Completed</div>
              </div>
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <div className="text-2xl font-bold text-slate-50">
                  {formatDuration(
                    dailyStats.reduce((sum, s) => sum + s.delay, 0) / Math.max(dailyStats.length, 1)
                  )}
                </div>
                <div className="text-sm text-slate-400">Avg Delay</div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h2 className="text-sm font-medium text-slate-400 mb-4">Category Distribution</h2>
              <div className="space-y-2">
                {Object.entries(
                  tasks.reduce((acc, task) => {
                    acc[task.category] = (acc[task.category] || 0) + 1;
                    return acc;
                  }, {} as Record<string, number>)
                ).map(([category, count]) => (
                  <div key={category} className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[category as Category] }}
                    />
                    <div className="flex-1">
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(count / tasks.length) * 100}%`,
                            backgroundColor: CATEGORY_COLORS[category as Category],
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-sm text-slate-400 w-8">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}