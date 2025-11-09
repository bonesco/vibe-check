import { NextResponse } from 'next/server';
import {
  getSurveys,
  getSurveyById,
  createSurvey,
  updateSurvey,
  deleteSurvey,
} from '@/lib/airtable';

// GET all surveys or a specific survey
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const status = searchParams.get('status');

    if (id) {
      const survey = await getSurveyById(id);
      if (!survey) {
        return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
      }
      return NextResponse.json(survey);
    }

    const filters = {};
    if (status) filters.status = status;

    const surveys = await getSurveys(filters);
    return NextResponse.json(surveys);
  } catch (error) {
    console.error('Error fetching surveys:', error);
    return NextResponse.json(
      { error: 'Failed to fetch surveys' },
      { status: 500 }
    );
  }
}

// POST - Create a new survey
export async function POST(request) {
  try {
    const data = await request.json();

    // Validate required fields
    if (!data.survey_name) {
      return NextResponse.json(
        { error: 'Survey name is required' },
        { status: 400 }
      );
    }

    const survey = await createSurvey(data);
    return NextResponse.json(survey, { status: 201 });
  } catch (error) {
    console.error('Error creating survey:', error);
    return NextResponse.json(
      { error: 'Failed to create survey' },
      { status: 500 }
    );
  }
}

// PATCH - Update a survey
export async function PATCH(request) {
  try {
    const data = await request.json();
    const { id, ...updateData } = data;

    if (!id) {
      return NextResponse.json(
        { error: 'Survey ID is required' },
        { status: 400 }
      );
    }

    const survey = await updateSurvey(id, updateData);
    return NextResponse.json(survey);
  } catch (error) {
    console.error('Error updating survey:', error);
    return NextResponse.json(
      { error: 'Failed to update survey' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a survey
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Survey ID is required' },
        { status: 400 }
      );
    }

    await deleteSurvey(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting survey:', error);
    return NextResponse.json(
      { error: 'Failed to delete survey' },
      { status: 500 }
    );
  }
}
