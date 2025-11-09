import { NextResponse } from 'next/server';
import {
  getSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
} from '@/lib/airtable';

// GET all schedules
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const filters = {};
    if (status) filters.status = status;

    const schedules = await getSchedules(filters);
    return NextResponse.json(schedules);
  } catch (error) {
    console.error('Error fetching schedules:', error);
    return NextResponse.json(
      { error: 'Failed to fetch schedules' },
      { status: 500 }
    );
  }
}

// POST - Create a new schedule
export async function POST(request) {
  try {
    const data = await request.json();

    // Validate required fields
    if (!data.survey_id || !data.client_ids || !data.frequency) {
      return NextResponse.json(
        { error: 'Missing required fields: survey_id, client_ids, frequency' },
        { status: 400 }
      );
    }

    const schedule = await createSchedule(data);
    return NextResponse.json(schedule, { status: 201 });
  } catch (error) {
    console.error('Error creating schedule:', error);
    return NextResponse.json(
      { error: 'Failed to create schedule' },
      { status: 500 }
    );
  }
}

// PATCH - Update a schedule
export async function PATCH(request) {
  try {
    const data = await request.json();
    const { id, ...updateData } = data;

    if (!id) {
      return NextResponse.json(
        { error: 'Schedule ID is required' },
        { status: 400 }
      );
    }

    const schedule = await updateSchedule(id, updateData);
    return NextResponse.json(schedule);
  } catch (error) {
    console.error('Error updating schedule:', error);
    return NextResponse.json(
      { error: 'Failed to update schedule' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a schedule
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Schedule ID is required' },
        { status: 400 }
      );
    }

    await deleteSchedule(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting schedule:', error);
    return NextResponse.json(
      { error: 'Failed to delete schedule' },
      { status: 500 }
    );
  }
}
