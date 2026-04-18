export interface ITask {
  _id: string;
  title: string;
  category: string;
  description: string[];
  start_plan: string;
  end_plan: string;
  actual_end: string | null;
  gap_with_previous: number;
  status: 'Not Started' | 'In Progress' | 'Done';
  createdAt: string;
  updatedAt: string;
}

export type Category = 'Work' | 'Personal' | 'Health' | 'Learning' | 'Shopping' | 'Meeting';

export const CATEGORIES: Category[] = ['Work', 'Personal', 'Health', 'Learning', 'Shopping', 'Meeting'];

export const CATEGORY_COLORS: Record<Category, string> = {
  Work: '#5E6AD2',
  Personal: '#D4FF00',
  Health: '#00F0FF',
  Learning: '#FF0055',
  Shopping: '#FF9900',
  Meeting: '#B026FF',
};

export const DEFAULT_GAP = 30;