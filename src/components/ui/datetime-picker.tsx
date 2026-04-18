'use client';

import * as React from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns';

import { cn } from '@/lib/utils';

interface DateTimePickerProps {
  value?: string;
  onChange: (value: string) => void;
  label?: string;
}

export function DateTimePicker({ value, onChange, label }: DateTimePickerProps) {
  const [date, setDate] = React.useState<Date | undefined>(
    value ? new Date(value) : new Date()
  );
  const [isOpen, setIsOpen] = React.useState(false);
  const pickerRef = React.useRef<HTMLDivElement>(null);
  const [viewDate, setViewDate] = React.useState(date || new Date());

  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = monthStart.getDay();

  const handleDateSelect = (d: Date) => {
    const newDate = date ? new Date(d) : new Date();
    newDate.setHours(date?.getHours() || 0, date?.getMinutes() || 0, 0, 0);
    setDate(newDate);
  };

  const handleTimeChange = (type: 'hour' | 'minute' | 'ampm', val: string) => {
    if (!date) return;
    const newDate = new Date(date);
    if (type === 'hour') {
      const h = parseInt(val);
      const currentIsPM = newDate.getHours() >= 12;
      newDate.setHours(currentIsPM ? h + 12 : h);
    } else if (type === 'minute') {
      newDate.setMinutes(parseInt(val));
    } else if (type === 'ampm') {
      const currentHours = newDate.getHours();
      if (val === 'PM' && currentHours < 12) newDate.setHours(currentHours + 12);
      else if (val === 'AM' && currentHours >= 12) newDate.setHours(currentHours - 12);
    }
    setDate(newDate);
  };

  const handleConfirm = () => {
    if (date) {
      onChange(date.toISOString());
    }
    setIsOpen(false);
  };

  const isSelected = (type: 'hour' | 'minute' | 'ampm', val: number | string) => {
    if (!date) return false;
    if (type === 'hour') return date.getHours() % 12 === parseInt(val as string) % 12;
    if (type === 'minute') return date.getMinutes() === val;
    if (type === 'ampm') {
      return (val === 'AM' && date.getHours() < 12) || (val === 'PM' && date.getHours() >= 12);
    }
    return false;
  };

  const inputStyle: React.CSSProperties = {
    background: 'rgba(7, 7, 13, 0.7)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: date ? 'var(--color-void-100)' : 'var(--color-void-500)',
    borderRadius: '10px',
  };

  const btnStyle = (selected: boolean): React.CSSProperties => ({
    background: selected ? 'var(--color-neon-cyan)' : 'transparent',
    color: selected ? 'var(--color-midnight-950)' : 'var(--color-void-300)',
  });

  const DayBtn = ({ d }: { d: Date }) => (
    <button
      type="button"
      onClick={() => handleDateSelect(d)}
      className="text-xs py-2 px-1.5 rounded-lg transition-colors font-medium"
      style={btnStyle(isSameDay(d, date || new Date(0)))}
    >
      {d.getDate()}
    </button>
  );

  const TimeBtn = ({ val, type }: { val: number; type: 'hour' | 'minute' }) => (
    <button
      type="button"
      onClick={() => handleTimeChange(type, val.toString())}
      className="text-xs py-2 px-3 rounded-lg font-medium"
      style={btnStyle(isSelected(type, val))}
    >
      {val}
    </button>
  );

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div ref={pickerRef} className="relative w-full">
      <button
        type="button"
        className={cn('w-full flex items-center justify-start font-normal h-10 px-3', !date && 'text-void-500')}
        style={inputStyle}
        onClick={() => setIsOpen(!isOpen)}
      >
        {date ? format(date, 'MM/dd/yyyy hh:mm aa') : label || 'Select date & time'}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.5)' }}
          onClick={() => setIsOpen(false)}
        >
          <div
            className="rounded-xl w-full max-w-lg p-4"
            style={{ background: 'rgba(12, 12, 20, 0.98)', border: '1px solid rgba(255,255,255,0.09)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}
            onClick={(e) => e.stopPropagation()}
          >
          <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <button type="button" onClick={() => setViewDate(subMonths(viewDate, 1))} className="p-1.5 rounded-lg hover:bg-white/10">
                  <ChevronLeft size={16} style={{ color: 'var(--color-void-300)' }} />
                </button>
                <span className="text-xs font-semibold" style={{ color: 'var(--color-void-100)' }}>
                  {format(viewDate, 'MMMM yyyy')}
                </span>
                <button type="button" onClick={() => setViewDate(addMonths(viewDate, 1))} className="p-1.5 rounded-lg hover:bg-white/10">
                  <ChevronRight size={16} style={{ color: 'var(--color-void-300)' }} />
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {['S','M','T','W','T','F','S'].map((d, i) => (
                  <div key={i} className="text-[10px] font-bold" style={{ color: 'var(--color-void-500)' }}>{d}</div>
                ))}
                {Array(startDay).fill(null).map((_, i) => <div key={`empty-${i}`} />)}
                {days.map((d) => <DayBtn key={d.toString()} d={d} />)}
              </div>
            </div>

            <div className="flex flex-col gap-1 text-center w-14 shrink-0">
              <span className="text-[10px] font-bold" style={{ color: 'var(--color-void-500)' }}>HR</span>
              <div className="flex flex-col gap-1 overflow-auto max-h-[160px]">
                {hours.map((h) => <TimeBtn key={h} val={h} type="hour" />)}
              </div>
            </div>

            <div className="flex flex-col gap-1 text-center w-14 shrink-0">
              <span className="text-[10px] font-bold" style={{ color: 'var(--color-void-500)' }}>MIN</span>
              <div className="flex flex-col gap-1 overflow-auto max-h-[160px]">
                {minutes.map((m) => <TimeBtn key={m} val={m} type="minute" />)}
              </div>
            </div>

            <div className="flex flex-col gap-1 text-center w-14 shrink-0">
              <span className="text-[10px] font-bold" style={{ color: 'var(--color-void-500)' }}>AM/PM</span>
              <div className="flex flex-col gap-1">
                {['AM', 'PM'].map((ap) => (
                  <button
                    key={ap}
                    type="button"
                    onClick={() => handleTimeChange('ampm', ap)}
                    className="text-xs py-2 px-3 rounded-lg font-semibold"
                    style={btnStyle(isSelected('ampm', ap))}
                  >
                    {ap}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-2.5 rounded-lg text-sm font-bold"
            style={{ background: 'var(--color-neon-cyan)', color: 'var(--color-midnight-950)' }}
          >
            Confirm
          </button>
          </div>
        </div>
      )}
    </div>
  );
}