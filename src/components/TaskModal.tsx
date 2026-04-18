'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Clock } from 'lucide-react';
import { ITask, CATEGORIES, DEFAULT_GAP } from '@/types';
import { cn } from '@/lib/utils';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Partial<ITask>) => void;
  task?: ITask | null;
}

function formatDateForInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${h}:${min}`;
}

function getDefaultDates() {
  const now = new Date();
  now.setMinutes(Math.ceil(now.getMinutes() / 15) * 15);
  const startPlan = formatDateForInput(now);
  const endTime = new Date(now.getTime() + 60 * 60 * 1000);
  const endPlan = formatDateForInput(endTime);
  return { startPlan, endPlan };
}

export default function TaskModal({ isOpen, onClose, onSave, task }: TaskModalProps) {
  const initialForm = useMemo(() => {
    if (task) {
      return {
        title: task.title,
        category: task.category,
        description: task.description.join('\n'),
        startPlan: formatDateForInput(new Date(task.start_plan)),
        endPlan: formatDateForInput(new Date(task.end_plan)),
        gap: task.gap_with_previous,
      };
    }
    const { startPlan, endPlan } = getDefaultDates();
    return {
      title: '',
      category: 'Personal',
      description: '',
      startPlan,
      endPlan,
      gap: DEFAULT_GAP,
    };
  }, [task]);

  const [title, setTitle] = useState(initialForm.title);
  const [category, setCategory] = useState(initialForm.category);
  const [description, setDescription] = useState(initialForm.description);
  const [startPlan, setStartPlan] = useState(initialForm.startPlan);
  const [endPlan, setEndPlan] = useState(initialForm.endPlan);
  const [gap, setGap] = useState(initialForm.gap);

  useEffect(() => {
    setTitle(initialForm.title);
    setCategory(initialForm.category);
    setDescription(initialForm.description);
    setStartPlan(initialForm.startPlan);
    setEndPlan(initialForm.endPlan);
    setGap(initialForm.gap);
  }, [initialForm]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const descArray = description
      .split('\n')
      .map((d) => d.trim())
      .filter((d) => d);
    onSave({
      title,
      category,
      description: descArray,
      start_plan: new Date(startPlan).toISOString(),
      end_plan: new Date(endPlan).toISOString(),
      gap_with_previous: gap,
    });
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-x-0 bottom-0 z-50 glass-panel rounded-t-[32px] border-b-0 border-white/10 px-6 pb-8 pt-4 max-h-[90vh] overflow-y-auto flex flex-col"
          >
            <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
            
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold uppercase tracking-wide text-white">
                {task ? 'EDIT / DIRECTIVE' : 'NEW / DIRECTIVE'}
              </h2>
              <button
                onClick={onClose}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X size={20} className="stroke-[1.5]" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 flex-1 layout-flow">
              <div className="space-y-1 group">
                <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest pl-1">
                  Designation
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="E.g. System Audit"
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-accent-primary focus:bg-accent-primary/5 transition-all text-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest pl-1">Sector</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white appearance-none focus:outline-none focus:border-accent-primary focus:bg-accent-primary/5 transition-all"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-base-100 text-white">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest pl-1">Buffer Zone (m)</label>
                  <input
                    type="number"
                    value={gap}
                    onChange={(e) => setGap(parseInt(e.target.value) || 30)}
                    min={0}
                    max={120}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-accent-primary focus:bg-accent-primary/5 transition-all font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 relative">
                  <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest pl-1">T-Minus (Start)</label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      value={startPlan}
                      onChange={(e) => setStartPlan(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-accent-primary focus:bg-accent-primary/5 transition-all font-mono text-sm [color-scheme:dark]"
                    />
                    <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  </div>
                </div>
                <div className="space-y-1 relative">
                  <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest pl-1">T-Zero (End)</label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      value={endPlan}
                      onChange={(e) => setEndPlan(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-accent-primary focus:bg-accent-primary/5 transition-all font-mono text-sm [color-scheme:dark]"
                    />
                    <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest pl-1">
                  Parameters (Line Delimited)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="> Initialize parameters&#10;> Execute protocols"
                  rows={4}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-accent-primary focus:bg-accent-primary/5 transition-all resize-none font-mono text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 mt-4 bg-white text-black hover:bg-accent-primary hover:text-white font-bold uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 group"
              >
                <span>{task ? 'CONFIRM_UPDATE' : 'INITIALIZE'}</span>
                <CheckCircle2 size={18} className="group-hover:scale-110 transition-transform" />
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}