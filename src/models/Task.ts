import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITask extends Document {
  title: string;
  category: string;
  description: string[];
  start_plan: Date;
  end_plan: Date;
  actual_end: Date | null;
  gap_with_previous: number;
  status: 'Not Started' | 'In Progress' | 'Done';
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Work', 'Personal', 'Health', 'Learning', 'Shopping', 'Meeting'],
      default: 'Personal',
    },
    description: {
      type: [String],
      default: [],
    },
    start_plan: {
      type: Date,
      required: true,
    },
    end_plan: {
      type: Date,
      required: true,
    },
    actual_end: {
      type: Date,
      default: null,
    },
    gap_with_previous: {
      type: Number,
      default: 30,
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Done'],
      default: 'Not Started',
    },
  },
  {
    timestamps: true,
  }
);

const Task: Model<ITask> = mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);

export default Task;