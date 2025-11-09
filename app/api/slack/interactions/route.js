import { NextResponse } from 'next/server';
import { createResponse } from '@/lib/airtable';
import { completeSurvey, postResultsToChannel } from '@/lib/slack';

// Store survey sessions in memory (in production, use Redis or database)
const surveySessions = new Map();

export async function POST(request) {
  try {
    const formData = await request.formData();
    const payload = JSON.parse(formData.get('payload'));

    const { type, user, actions, message } = payload;

    if (type === 'block_actions') {
      const action = actions[0];
      const userId = user.id;

      // Extract survey info from block_id (format: survey_{surveyId}_q{questionNum})
      const blockId = action.block_id;
      const match = blockId.match(/survey_(.+)_q(\d+)/);

      if (match) {
        const surveyId = match[1];
        const questionNum = parseInt(match[2]);

        // Get or create survey session
        const sessionKey = `${userId}_${surveyId}`;
        let session = surveySessions.get(sessionKey);

        if (!session) {
          session = {
            userId,
            surveyId,
            answers: {},
            startTime: Date.now(),
          };
          surveySessions.set(sessionKey, session);
        }

        // Store the answer
        session.answers[`answer_${questionNum}`] = action.value || action.selected_option?.value;

        // Check if this was the last question (you'll need to know total questions)
        // For now, assume 3 questions max
        const totalQuestions = 3;

        if (questionNum < totalQuestions) {
          // Send next question (this will be handled by the survey flow logic)
          return NextResponse.json({ ok: true });
        } else {
          // Survey complete - save to Airtable
          const responseTime = Math.floor((Date.now() - session.startTime) / 1000);

          // Create response in Airtable
          await createResponse({
            // client_id: session.clientId, // You'll need to track this
            // survey_id: surveyId,
            answer_1: session.answers.answer_1 || '',
            answer_2: session.answers.answer_2 || '',
            answer_3: session.answers.answer_3 || '',
            response_time_seconds: responseTime,
          });

          // Send completion message
          await completeSurvey(userId);

          // Post results to channel
          await postResultsToChannel('Client Name', 'Survey Name', [
            { question: 'Question 1', answer: session.answers.answer_1 },
            { question: 'Question 2', answer: session.answers.answer_2 },
            { question: 'Question 3', answer: session.answers.answer_3 },
          ]);

          // Clear session
          surveySessions.delete(sessionKey);

          return NextResponse.json({ ok: true });
        }
      }
    }

    if (type === 'view_submission') {
      // Handle modal submissions if needed
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error handling Slack interaction:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ message: 'Slack interactions endpoint' });
}
