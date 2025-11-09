const { App } = require('@slack/bolt');

// Initialize Slack app
const slackApp = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: false, // We'll use HTTP mode for Vercel
});

// Helper function to send a survey question to a user
const sendSurveyQuestion = async (userId, questionText, questionType, questionNumber, totalQuestions, surveyId) => {
  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Question ${questionNumber} of ${totalQuestions}*\n\n${questionText}`,
      },
    },
  ];

  // Add appropriate input based on question type
  if (questionType === 'Scale 1-5') {
    blocks.push({
      type: 'actions',
      block_id: `survey_${surveyId}_q${questionNumber}`,
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: '😟 1' },
          value: '1',
          action_id: `answer_${questionNumber}_1`,
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: '😐 2' },
          value: '2',
          action_id: `answer_${questionNumber}_2`,
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: '🙂 3' },
          value: '3',
          action_id: `answer_${questionNumber}_3`,
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: '😊 4' },
          value: '4',
          action_id: `answer_${questionNumber}_4`,
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: '🎉 5' },
          value: '5',
          action_id: `answer_${questionNumber}_5`,
        },
      ],
    });
  } else if (questionType === 'Emoji') {
    blocks.push({
      type: 'actions',
      block_id: `survey_${surveyId}_q${questionNumber}`,
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: '😟' },
          value: 'sad',
          action_id: `answer_${questionNumber}_sad`,
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: '😐' },
          value: 'neutral',
          action_id: `answer_${questionNumber}_neutral`,
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: '😊' },
          value: 'happy',
          action_id: `answer_${questionNumber}_happy`,
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: '🎉' },
          value: 'excited',
          action_id: `answer_${questionNumber}_excited`,
        },
      ],
    });
  } else if (questionType === 'Text') {
    blocks.push({
      type: 'input',
      block_id: `survey_${surveyId}_q${questionNumber}`,
      element: {
        type: 'plain_text_input',
        action_id: `answer_${questionNumber}_text`,
        multiline: true,
      },
      label: {
        type: 'plain_text',
        text: 'Your answer',
      },
    });
  }

  try {
    const result = await slackApp.client.chat.postMessage({
      token: process.env.SLACK_BOT_TOKEN,
      channel: userId,
      text: questionText,
      blocks,
    });
    return result;
  } catch (error) {
    console.error('Error sending survey question:', error);
    throw error;
  }
};

// Helper function to send initial survey greeting
const startSurvey = async (userId, surveyName) => {
  try {
    const result = await slackApp.client.chat.postMessage({
      token: process.env.SLACK_BOT_TOKEN,
      channel: userId,
      text: `Hey! Quick vibe check 👋`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `Hey! Quick vibe check 👋\n\nI have a few questions for you about *${surveyName}*. It'll only take a minute!`,
          },
        },
      ],
    });
    return result;
  } catch (error) {
    console.error('Error starting survey:', error);
    throw error;
  }
};

// Helper function to send completion message
const completeSurvey = async (userId) => {
  try {
    const result = await slackApp.client.chat.postMessage({
      token: process.env.SLACK_BOT_TOKEN,
      channel: userId,
      text: "Thanks! You're awesome 🎉",
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: "Thanks! You're awesome 🎉",
          },
        },
      ],
    });
    return result;
  } catch (error) {
    console.error('Error completing survey:', error);
    throw error;
  }
};

// Helper function to post results to channel
const postResultsToChannel = async (clientName, surveyName, answers) => {
  const blocks = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: '📊 New Survey Response',
      },
    },
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Client:*\n${clientName}`,
        },
        {
          type: 'mrkdwn',
          text: `*Survey:*\n${surveyName}`,
        },
      ],
    },
    {
      type: 'divider',
    },
  ];

  // Add answers
  answers.forEach((answer, index) => {
    if (answer.question && answer.answer) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Q${index + 1}: ${answer.question}*\n${answer.answer}`,
        },
      });
    }
  });

  try {
    const result = await slackApp.client.chat.postMessage({
      token: process.env.SLACK_BOT_TOKEN,
      channel: process.env.RESULTS_CHANNEL_ID,
      text: `New survey response from ${clientName}`,
      blocks,
    });
    return result;
  } catch (error) {
    console.error('Error posting results to channel:', error);
    throw error;
  }
};

// Get user info
const getUserInfo = async (userId) => {
  try {
    const result = await slackApp.client.users.info({
      token: process.env.SLACK_BOT_TOKEN,
      user: userId,
    });
    return result.user;
  } catch (error) {
    console.error('Error getting user info:', error);
    throw error;
  }
};

module.exports = {
  slackApp,
  sendSurveyQuestion,
  startSurvey,
  completeSurvey,
  postResultsToChannel,
  getUserInfo,
};
