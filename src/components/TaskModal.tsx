'use client';

import { useState, useEffect, useMemo, FormEvent } from 'react';
import { Zap, Clock, AlignLeft, Tag, Timer, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DateTimePicker } from '@/components/ui/datetime-picker';
import { ITask, CATEGORIES, CATEGORY_COLORS, Category, DEFAULT_GAP } from '@/types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Partial<ITask>) => void;
  onDelete?: (taskId: string) => void;
  task?: ITask | null;
}

const STATUS_OPTIONS: { value: ITask['status']; label: string; color: string }[] = [
  { value: 'Not Started', label: 'Not Started', color: 'var(--color-void-400)' },
  { value: 'In Progress', label: 'In Progress', color: 'var(--color-neon-cyan)' },
  { value: 'Done',        label: 'Done',        color: 'var(--color-neon-lime)' },
];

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
  return {
    startPlan: formatDateForInput(now),
    endPlan: formatDateForInput(new Date(now.getTime() + 60 * 60 * 1000)),
  };
}

export default function TaskModal({ isOpen, onClose, onSave, onDelete, task }: TaskModalProps) {
  const initialForm = useMemo(() => {
    if (task) {
      return {
        title: task.title,
        category: task.category,
        description: task.description.join('\n'),
        startPlan: task.start_plan,
        endPlan: task.end_plan,
        gap: task.gap_with_previous,
        status: task.status,
      };
    }
    const { startPlan, endPlan } = getDefaultDates();
    return {
      title: '',
      category: 'Work',
      description: '',
      startPlan,
      endPlan,
      gap: DEFAULT_GAP,
      status: 'Not Started' as ITask['status'],
    };
  }, [task]);

  const [title, setTitle]           = useState(initialForm.title);
  const [category, setCategory]     = useState(initialForm.category);
  const [description, setDescription] = useState(initialForm.description);
  const [startPlan, setStartPlan]   = useState(initialForm.startPlan);
  const [endPlan, setEndPlan]       = useState(initialForm.endPlan);
  const [gap, setGap]               = useState(initialForm.gap);
  const [status, setStatus]         = useState<ITask['status']>(initialForm.status);

  useEffect(() => {
    if (isOpen) {
      if (task) {
        setTitle(task.title);
        setCategory(task.category);
        setDescription(task.description.join('\n'));
        setStartPlan(task.start_plan);
        setEndPlan(task.end_plan);
        setGap(task.gap_with_previous);
        setStatus(task.status);
      } else {
        const def = getDefaultDates();
        setTitle('');
        setCategory('Work');
        setDescription('');
        setStartPlan(def.startPlan);
        setEndPlan(def.endPlan);
        setGap(DEFAULT_GAP);
        setStatus('Not Started');
      }
    }
  }, [isOpen, task]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const descArray = description.split('\n').map(d => d.trim()).filter(Boolean);
    onSave({
      title,
      category,
      description: descArray,
      start_plan: new Date(startPlan).toISOString(),
      end_plan: new Date(endPlan).toISOString(),
      gap_with_previous: gap,
      status,
    });
  }

  const categoryColor = CATEGORY_COLORS[category as Category] ?? 'var(--color-neon-cyan)';

  const inputStyle = {
    background: 'rgba(7, 7, 13, 0.7)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: 'var(--color-void-100)',
    borderRadius: '10px',
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="w-[calc(100vw-32px)] max-w-md sm:max-w-lg rounded-2xl p-0 overflow-hidden"
        style={{
          background: 'rgba(12, 12, 20, 0.97)',
          border: '1px solid rgba(255,255,255,0.09)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)',
        }}
      >
        {/* Color accent top bar based on category */}
        <div
          className="h-1 w-full"
          style={{ background: `linear-gradient(90deg, ${categoryColor}88, ${categoryColor}22)` }}
        />

        <div className="px-5 pt-4 pb-5">
          <DialogHeader className="mb-5">
            <DialogTitle
              className="flex items-center gap-2 text-lg font-bold"
              style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', color: 'var(--color-void-100)' }}
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: `${categoryColor}22`, border: `1px solid ${categoryColor}44` }}
              >
                <Zap size={14} style={{ color: categoryColor }} />
              </div>
              {task ? 'Edit Task' : 'New Task'}
            </DialogTitle>
            <DialogDescription style={{ color: 'var(--color-void-500)', fontSize: '12px' }}>
              {task ? 'Update the details below' : 'Add a sprint to your schedule'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div className="space-y-1.5">
              <Label
                htmlFor="title"
                className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider"
                style={{ color: 'var(--color-void-400)' }}
              >
                <Zap size={10} /> Title
              </Label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                required
                style={inputStyle}
                className="placeholder:text-void-600 focus-visible:border-neon-cyan/50 focus-visible:ring-0 h-10"
              />
            </div>

            {/* Category + Status row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="category"
                  className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider"
                  style={{ color: 'var(--color-void-400)' }}
                >
                  <Tag size={10} /> Category
                </Label>
                <Select value={category} onValueChange={(v) => v && setCategory(v)}>
                  <SelectTrigger
                    style={{ ...inputStyle, height: '40px' }}
                    className="focus:ring-0"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: categoryColor }}
                      />
                      <SelectValue placeholder="Category" />
                    </div>
                  </SelectTrigger>
                  <SelectContent
                    style={{
                      background: 'rgba(15,15,24,0.98)',
                      border: '1px solid rgba(255,255,255,0.09)',
                      borderRadius: '12px',
                    }}
                  >
                    {CATEGORIES.map((cat) => (
                      <SelectItem
                        key={cat}
                        value={cat}
                        style={{ color: 'var(--color-void-100)' }}
                        className="focus:bg-midnight-700 rounded-lg"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ background: CATEGORY_COLORS[cat as Category] }}
                          />
                          {cat}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label
                  className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider"
                  style={{ color: 'var(--color-void-400)' }}
                >
                  <Timer size={10} /> Gap (min)
                </Label>
                <Input
                  type="number"
                  value={gap}
                  onChange={(e) => setGap(parseInt(e.target.value) || 30)}
                  min={0}
                  max={120}
                  style={inputStyle}
                  className="h-10 focus-visible:ring-0 focus-visible:border-neon-cyan/50"
                />
              </div>
            </div>

            {/* Status pills */}
            <div className="space-y-1.5">
              <Label
                className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider"
                style={{ color: 'var(--color-void-400)' }}
              >
                Status
              </Label>
              <div className="flex gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className="flex-1 py-2 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all"
                    style={status === opt.value ? {
                      background: `${opt.color}22`,
                      border: `1px solid ${opt.color}66`,
                      color: opt.color,
                    } : {
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.07)',
                      color: 'var(--color-void-500)',
                    }}
                  >
                    {opt.label.replace(' ', '\n')}
                  </button>
                ))}
              </div>
            </div>

            {/* Time range */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label
                  className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider"
                  style={{ color: 'var(--color-void-400)' }}
                >
                  <Clock size={10} /> Start
                </Label>
                <DateTimePicker
                  value={startPlan}
                  onChange={setStartPlan}
                  label="Start time"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider"
                  style={{ color: 'var(--color-void-400)' }}
                >
                  <Clock size={10} /> End
                </Label>
                <DateTimePicker
                  value={endPlan}
                  onChange={setEndPlan}
                  label="End time"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label
                htmlFor="description"
                className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider"
                style={{ color: 'var(--color-void-400)' }}
              >
                <AlignLeft size={10} /> Notes
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add steps or notes, one per line…"
                rows={3}
                style={{ ...inputStyle, resize: 'none' }}
                className="placeholder:text-void-600 focus-visible:ring-0 focus-visible:border-neon-cyan/50 text-sm"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {task && onDelete && (
                <Button
                  type="button"
                  onClick={() => {
                    if (confirm('Delete this task?')) {
                      onDelete(task._id);
                    }
                  }}
                  className="h-12 rounded-xl font-mono font-bold text-xs uppercase tracking-widest"
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    color: '#EF4444',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                  }}
                >
                  <Trash2 size={16} className="mr-2" />
                  Delete
                </Button>
              )}
              <Button
                type="submit"
                className="flex-1 h-12 rounded-xl font-mono font-bold text-xs uppercase tracking-widest"
                style={{
                  background: categoryColor,
                  color: 'var(--color-midnight-950)',
                  boxShadow: `0 0 24px ${categoryColor}55`,
                  border: 'none',
                }}
              >
                {task ? 'Update Task' : '+ Add to Schedule'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
