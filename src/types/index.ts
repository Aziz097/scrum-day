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
  Work:     '#4D9EFF',
  Personal: '#FF6EC7',
  Health:   '#4ADE80',
  Learning: '#B66DFF',
  Shopping: '#FFB830',
  Meeting:  '#00F5D4',
};

export const DEFAULT_GAP = 30;