import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Task from '@/models/Task';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();
    const { id } = await params;
    
    const body = await request.json();
    const completionTime = body.actual_end ? new Date(body.actual_end) : new Date();
    
    const completedTask = await Task.findById(id);
    
    if (!completedTask) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }
    
    await Task.findByIdAndUpdate(id, {
      status: 'Done',
      actual_end: completionTime,
    });
    
    const dayStart = new Date(completionTime);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(completionTime);
    dayEnd.setHours(23, 59, 59, 999);
    
    const subsequentTasks = await Task.find({
      _id: { $gt: id },
      start_plan: { $gte: dayStart, $lte: dayEnd },
      status: { $ne: 'Done' },
    }).sort({ start_plan: 1 });
    
    let newStartTime = new Date(completionTime);
    
    for (const task of subsequentTasks) {
      const gap = task.gap_with_previous || 30;
      const originalDuration = new Date(task.end_plan).getTime() - new Date(task.start_plan).getTime();
      
      const potentialStart = new Date(newStartTime.getTime() + gap * 60 * 1000);
      const originalStart = new Date(task.start_plan);
      
      if (potentialStart > originalStart) {
        const newStart = potentialStart;
        const newEnd = new Date(newStart.getTime() + originalDuration);
        
        await Task.findByIdAndUpdate(task._id, {
          start_plan: newStart,
          end_plan: newEnd,
        });
        
        newStartTime = newEnd;
      } else {
        newStartTime = new Date(task.end_plan);
      }
    }
    
    const updatedTasks = await Task.find({
      start_plan: { $gte: dayStart, $lte: dayEnd },
    }).sort({ start_plan: 1 });
    
    return NextResponse.json({ tasks: updatedTasks });
  } catch (error) {
    console.error('Error completing task:', error);
    return NextResponse.json(
      { error: 'Failed to complete task' },
      { status: 500 }
    );
  }
}