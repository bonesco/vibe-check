// Format date to readable string
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Calculate next run date based on frequency
export const calculateNextRun = (frequency, dayOfWeek, time) => {
  const now = new Date();
  const [hours, minutes] = time.split(':').map(Number);

  const daysOfWeek = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6,
  };

  const targetDay = daysOfWeek[dayOfWeek];
  const currentDay = now.getDay();

  let daysUntilNext = targetDay - currentDay;
  if (daysUntilNext <= 0) {
    if (frequency === 'Weekly') {
      daysUntilNext += 7;
    } else if (frequency === 'Bi-weekly') {
      daysUntilNext += 14;
    } else if (frequency === 'Monthly') {
      daysUntilNext += 30;
    }
  }

  const nextRun = new Date(now);
  nextRun.setDate(now.getDate() + daysUntilNext);
  nextRun.setHours(hours, minutes, 0, 0);

  return nextRun.toISOString();
};

// Determine sentiment from scale answer
export const determineSentiment = (answer, questionType) => {
  if (questionType === 'Scale 1-5') {
    const value = parseInt(answer);
    if (value <= 2) return 'Negative';
    if (value === 3) return 'Neutral';
    return 'Positive';
  }

  if (questionType === 'Emoji') {
    if (answer === 'sad') return 'Negative';
    if (answer === 'neutral') return 'Neutral';
    return 'Positive';
  }

  return 'Neutral';
};

// Format time remaining
export const formatTimeRemaining = (seconds) => {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h`;
};

// Validate email
export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Get stats from responses
export const calculateStats = (responses) => {
  if (!responses || responses.length === 0) {
    return {
      total: 0,
      positive: 0,
      neutral: 0,
      negative: 0,
      averageResponseTime: 0,
      responseRate: 0,
    };
  }

  const total = responses.length;
  const positive = responses.filter((r) => r.sentiment === 'Positive').length;
  const neutral = responses.filter((r) => r.sentiment === 'Neutral').length;
  const negative = responses.filter((r) => r.sentiment === 'Negative').length;

  const totalTime = responses.reduce(
    (sum, r) => sum + (r.response_time_seconds || 0),
    0
  );
  const averageResponseTime = total > 0 ? Math.floor(totalTime / total) : 0;

  return {
    total,
    positive,
    neutral,
    negative,
    averageResponseTime,
    responseRate: 100, // For MVP, assume 100% response rate
  };
};

// Group responses by date
export const groupResponsesByDate = (responses) => {
  const grouped = {};

  responses.forEach((response) => {
    const date = new Date(response.submitted_at).toLocaleDateString();
    if (!grouped[date]) {
      grouped[date] = [];
    }
    grouped[date].push(response);
  });

  return grouped;
};

// Check if schedule should run today
export const shouldRunToday = (schedule) => {
  if (!schedule.next_run) return false;

  const nextRun = new Date(schedule.next_run);
  const today = new Date();

  return (
    nextRun.getDate() === today.getDate() &&
    nextRun.getMonth() === today.getMonth() &&
    nextRun.getFullYear() === today.getFullYear()
  );
};

// Truncate text
export const truncate = (text, length = 50) => {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};
