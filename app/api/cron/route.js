import { NextResponse } from 'next/server';
import {
  getSchedules,
  updateSchedule,
  getSurveyById,
  getClientById,
} from '@/lib/airtable';
import { startSurvey, sendSurveyQuestion } from '@/lib/slack';
import { shouldRunToday, calculateNextRun } from '@/lib/utils';

// This endpoint is called by Vercel Cron
export async function GET(request) {
  try {
    // Verify this is coming from Vercel Cron (optional but recommended)
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      // For MVP, we'll skip this check, but add it in production
      // return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Cron job started:', new Date().toISOString());

    // Get all active schedules
    const schedules = await getSchedules({ status: 'Active' });

    let surveysTriggered = 0;

    for (const schedule of schedules) {
      // Check if this schedule should run today
      if (shouldRunToday(schedule)) {
        console.log('Processing schedule:', schedule.id);

        // Get survey details
        const surveyId = schedule.survey_id?.[0];
        if (!surveyId) continue;

        const survey = await getSurveyById(surveyId);
        if (!survey) continue;

        // Get client IDs
        const clientIds = schedule.client_ids || [];

        // Send survey to each client
        for (const clientId of clientIds) {
          try {
            const client = await getClientById(clientId);
            if (!client || client.status !== 'Active') continue;

            // Start survey
            await startSurvey(client.slack_user_id, survey.survey_name);

            // Send first question after a short delay
            setTimeout(async () => {
              try {
                await sendSurveyQuestion(
                  client.slack_user_id,
                  survey.question_1,
                  survey.question_1_type,
                  1,
                  3,
                  survey.id
                );
              } catch (error) {
                console.error('Error sending question to client:', clientId, error);
              }
            }, 1000);

            surveysTriggered++;
          } catch (error) {
            console.error('Error processing client:', clientId, error);
          }
        }

        // Update next_run date
        const nextRun = calculateNextRun(
          schedule.frequency,
          schedule.day_of_week,
          schedule.time
        );

        await updateSchedule(schedule.id, { next_run: nextRun });
      }
    }

    console.log(`Cron job completed. Surveys triggered: ${surveysTriggered}`);

    return NextResponse.json({
      success: true,
      surveysTriggered,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error in cron job:', error);
    return NextResponse.json(
      { error: 'Cron job failed', details: error.message },
      { status: 500 }
    );
  }
}

// Allow POST for manual triggering
export async function POST(request) {
  return GET(request);
}
