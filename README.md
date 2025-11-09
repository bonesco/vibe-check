# Vibe Check - Slack Survey App

A Slack app that sends simple 1-3 question surveys to clients, collects their responses privately, and displays results in an admin dashboard.

## Features

- **Slack Bot Integration**: Send surveys via Slack DMs with interactive buttons and text inputs
- **Admin Dashboard**: Manage clients, surveys, schedules, and view responses
- **Automated Scheduling**: Set up recurring surveys (weekly, bi-weekly, monthly)
- **Response Tracking**: View sentiment analysis and response times
- **Airtable Backend**: Simple, no-code database solution

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Airtable
- **Slack**: Slack Bolt SDK
- **Authentication**: NextAuth.js
- **Hosting**: Vercel
- **Scheduling**: Vercel Cron Jobs

## Prerequisites

Before you begin, you'll need:

1. A Slack workspace (admin access)
2. An Airtable account
3. A Vercel account (for deployment)
4. Node.js 18+ installed locally

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd vibe-check
npm install
```

### 2. Set Up Airtable

1. Go to [Airtable](https://airtable.com) and create a new base called "Vibe Check"
2. Create the following tables with these fields:

**Clients Table**:
- `name` (Single line text)
- `email` (Email)
- `slack_user_id` (Single line text)
- `project` (Single line text)
- `status` (Single select: Active, Paused, Archived)
- `created_at` (Date)

**Surveys Table**:
- `survey_name` (Single line text)
- `question_1` (Long text)
- `question_1_type` (Single select: Text, Scale 1-5, Emoji, Multiple Choice)
- `question_2` (Long text)
- `question_2_type` (Single select: Text, Scale 1-5, Emoji, Multiple Choice)
- `question_3` (Long text)
- `question_3_type` (Single select: Text, Scale 1-5, Emoji, Multiple Choice)
- `status` (Single select: Active, Draft, Archived)
- `created_at` (Date)

**Responses Table**:
- `client_id` (Link to Clients)
- `survey_id` (Link to Surveys)
- `answer_1` (Long text)
- `answer_2` (Long text)
- `answer_3` (Long text)
- `sentiment` (Single select: Positive, Neutral, Negative)
- `submitted_at` (Date)
- `response_time_seconds` (Number)

**Schedules Table**:
- `survey_id` (Link to Surveys)
- `client_ids` (Link to Clients, allow multiple)
- `frequency` (Single select: Weekly, Bi-weekly, Monthly, One-time)
- `day_of_week` (Single select: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday)
- `time` (Single line text)
- `next_run` (Date)
- `status` (Single select: Active, Paused)

3. Get your API key from Account Settings
4. Get your Base ID from the base URL (e.g., `https://airtable.com/appXXXXXXXXXX/...`)

### 3. Set Up Slack App

1. Go to [api.slack.com/apps](https://api.slack.com/apps) and create a new app
2. Choose "From scratch", name it "Vibe Check", and select your workspace

**OAuth & Permissions**:
- Add these Bot Token Scopes:
  - `chat:write`
  - `im:write`
  - `im:read`
  - `channels:read`
  - `users:read`
  - `commands`
- Install the app to your workspace
- Copy the "Bot User OAuth Token" (starts with `xoxb-`)

**Interactivity & Shortcuts**:
- Enable Interactivity
- Set Request URL to: `https://your-app.vercel.app/api/slack/interactions`

**Event Subscriptions**:
- Enable Events
- Set Request URL to: `https://your-app.vercel.app/api/slack/events`
- Subscribe to bot events: `message.im`, `app_mention`

**Slash Commands**:
- Create command: `/vibecheck`
- Request URL: `https://your-app.vercel.app/api/slack/commands`
- Description: "Start a vibe check survey"

**App Credentials**:
- Go to "Basic Information"
- Copy "Signing Secret"

**Results Channel**:
- Create a private channel in Slack for posting results
- Get the Channel ID (click channel name → bottom of modal)

### 4. Configure Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Fill in your credentials:

```env
# Airtable
AIRTABLE_API_KEY=your_api_key
AIRTABLE_BASE_ID=your_base_id

# Slack
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your_signing_secret
SLACK_APP_TOKEN=xapp-your-app-token (optional for Socket Mode)
RESULTS_CHANNEL_ID=C1234567890

# NextAuth
NEXTAUTH_SECRET=generate_a_random_secret_string
NEXTAUTH_URL=http://localhost:3000

# Simple Auth
ADMIN_PASSWORD=your_secure_password
```

To generate `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add all environment variables from `.env.local`
4. Update `NEXTAUTH_URL` to your production URL
5. Deploy!

After deployment:
- Update Slack app URLs with your production domain
- The cron job will run automatically every Monday at 9am (configured in `vercel.json`)

## Usage

### Admin Dashboard

1. Go to your app URL and log in with your admin password
2. **Add Clients**: Navigate to Clients page and add client information including their Slack User ID
3. **Create Surveys**: Go to Surveys page and create survey templates with 1-3 questions
4. **Set Up Schedules**: Go to Schedule page to automate survey delivery

### Finding Slack User IDs

To get a user's Slack ID:
1. Click on their profile in Slack
2. Click "More" → "Copy member ID"
3. Or use the Slack API: `https://slack.com/api/users.list?token=YOUR_TOKEN`

### Manual Survey Trigger

Users can type `/vibecheck` in Slack to manually start a survey.

### Survey Flow

1. Bot sends greeting message
2. Bot presents first question with appropriate input type
3. User responds
4. Bot immediately sends next question
5. After all questions, bot sends thank you message
6. Bot posts formatted results to the results channel

## Project Structure

```
vibe-check/
├── app/
│   ├── api/              # API routes
│   │   ├── slack/        # Slack integration endpoints
│   │   ├── airtable/     # Airtable CRUD operations
│   │   ├── cron/         # Scheduled job handler
│   │   └── auth/         # NextAuth configuration
│   ├── dashboard/        # Dashboard page
│   ├── clients/          # Client management page
│   ├── surveys/          # Survey management page
│   ├── schedule/         # Schedule management page
│   └── login/            # Login page
├── components/           # React components
├── lib/                  # Utility functions and helpers
│   ├── airtable.js       # Airtable API wrapper
│   ├── slack.js          # Slack client and helpers
│   └── utils.js          # General utilities
└── public/               # Static assets
```

## Development Phases

### Phase 1: Core Slack Bot ✅
- Slack event handlers
- Survey flow implementation
- Response storage in Airtable

### Phase 2: Dashboard ✅
- Authentication
- Client management
- Survey creation
- Response viewing

### Phase 3: Scheduling ✅
- Schedule creation
- Vercel cron job
- Automated survey sending

### Phase 4: Polish (Future)
- Advanced visualizations
- Export to CSV
- Response filtering
- Email notifications
- Anonymous responses

## API Endpoints

### Slack
- `POST /api/slack/events` - Handle Slack events
- `POST /api/slack/interactions` - Handle button clicks and form submissions
- `POST /api/slack/commands` - Handle slash commands

### Airtable
- `GET/POST/PATCH/DELETE /api/airtable/clients` - Client CRUD
- `GET/POST/PATCH/DELETE /api/airtable/surveys` - Survey CRUD
- `GET/POST /api/airtable/responses` - Response CRUD
- `GET/POST/PATCH/DELETE /api/airtable/schedules` - Schedule CRUD

### Cron
- `GET /api/cron` - Triggered by Vercel cron job

## Troubleshooting

### Slack Events Not Received
- Check that your Vercel app is deployed and accessible
- Verify Event Subscriptions URL is correct
- Check Slack app Event Subscriptions page for errors

### Authentication Issues
- Ensure `NEXTAUTH_SECRET` is set
- Clear browser cookies and try again
- Check that `NEXTAUTH_URL` matches your domain

### Cron Job Not Running
- Check Vercel dashboard for cron job logs
- Verify `vercel.json` is committed to git
- Ensure your Vercel plan supports cron jobs

### Airtable Errors
- Verify API key has correct permissions
- Check that Base ID is correct
- Ensure table names and field names match exactly

## Contributing

This is an MVP. Future enhancements could include:
- Multi-language support
- Custom question types
- Advanced analytics
- Team collaboration features
- Webhook integrations

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
