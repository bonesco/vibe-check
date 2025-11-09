import { NextResponse } from 'next/server';
import { getResponses, createResponse } from '@/lib/airtable';

// GET all responses with optional filters
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('client_id');
    const surveyId = searchParams.get('survey_id');

    const filters = {};
    if (clientId) filters.client_id = clientId;
    if (surveyId) filters.survey_id = surveyId;

    const responses = await getResponses(filters);
    return NextResponse.json(responses);
  } catch (error) {
    console.error('Error fetching responses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch responses' },
      { status: 500 }
    );
  }
}

// POST - Create a new response
export async function POST(request) {
  try {
    const data = await request.json();

    const response = await createResponse(data);
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating response:', error);
    return NextResponse.json(
      { error: 'Failed to create response' },
      { status: 500 }
    );
  }
}
