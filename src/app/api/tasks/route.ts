import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Task from '@/models/Task';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const status = searchParams.get('status');
    
    let query: Record<string, unknown> = {};
    
    if (date) {
      const targetDate = new Date(date);
      const nextDate = new Date(targetDate);
      nextDate.setDate(nextDate.getDate() + 1);
      
      query = {
        start_plan: {
          $gte: new Date(targetDate.setHours(0, 0, 0, 0)),
          $lt: new Date(nextDate.setHours(0, 0, 0, 0)),
        },
      };
    }
    
    if (status) {
      query.status = status;
    }
    
    const tasks = await Task.find(query).sort({ start_plan: 1 });
    
    return NextResponse.json({ tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const {
      title,
      category,
      description,
      start_plan,
      end_plan,
      gap_with_previous,
    } = body;
    
    if (!title || !start_plan || !end_plan) {
      return NextResponse.json(
        { error: 'Title, start_plan, and end_plan are required' },
        { status: 400 }
      );
    }
    
    const lastTask = await Task.findOne({
      start_plan: { $lte: new Date(start_plan) },
    }).sort({ start_plan: -1 });
    
    let effectiveGap = gap_with_previous || 30;
    if (lastTask) {
      effectiveGap = lastTask.gap_with_previous || 30;
    }
    
    const task = await Task.create({
      title,
      category: category || 'Personal',
      description: description || [],
      start_plan: new Date(start_plan),
      end_plan: new Date(end_plan),
      gap_with_previous: effectiveGap,
      status: 'Not Started',
    });
    
    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    );
  }
}