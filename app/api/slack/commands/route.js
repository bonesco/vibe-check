import { NextResponse } from 'next/server';
import { getSurveys, getClientById } from '@/lib/airtable';
import { startSurvey, sendSurveyQuestion } from '@/lib/slack';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const command = formData.get('command');
    const text = formData.get('text');
    const userId = formData.get('user_id');
    const userName = formData.get('user_name');

    // Handle /vibecheck command
    if (command === '/vibecheck') {
      // Get active surveys
      const surveys = await getSurveys({ status: 'Active' });

      if (surveys.length === 0) {
        return NextResponse.json({
          response_type: 'ephemeral',
          text: 'No active surveys available at the moment.',
        });
      }

      // Use first active survey for MVP
      const survey = surveys[0];

      // Start survey
      await startSurvey(userId, survey.survey_name);

      // Send first question
      setTimeout(async () => {
        await sendSurveyQuestion(
          userId,
          survey.question_1,
          survey.question_1_type,
          1,
          3,
          survey.id
        );
      }, 1000);

      return NextResponse.json({
        response_type: 'ephemeral',
        text: 'Survey started! Check your DMs.',
      });
    }

    // Handle /vibecheck-admin command (for testing)
    if (command === '/vibecheck-admin') {
      return NextResponse.json({
        response_type: 'ephemeral',
        text: `Admin commands:\n• \`/vibecheck\` - Start a survey\n• Check the dashboard at ${process.env.NEXTAUTH_URL}/dashboard`,
      });
    }

    return NextResponse.json({
      response_type: 'ephemeral',
      text: 'Unknown command',
    });
  } catch (error) {
    console.error('Error handling Slack command:', error);
    return NextResponse.json({
      response_type: 'ephemeral',
      text: 'Error processing command. Please try again.',
    });
  }
}

export async function GET() {
  return NextResponse.json({ message: 'Slack commands endpoint' });
}
