const Airtable = require('airtable');

// Initialize Airtable
const base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY }).base(
  process.env.AIRTABLE_BASE_ID
);

// Table names
const TABLES = {
  CLIENTS: 'Clients',
  SURVEYS: 'Surveys',
  RESPONSES: 'Responses',
  SCHEDULES: 'Schedules',
};

// Clients operations
const getClients = async (filters = {}) => {
  const records = [];
  const query = base(TABLES.CLIENTS).select({
    view: 'Grid view',
  });

  await query.eachPage((pageRecords, fetchNextPage) => {
    pageRecords.forEach((record) => {
      records.push({
        id: record.id,
        ...record.fields,
      });
    });
    fetchNextPage();
  });

  // Apply filters if provided
  if (filters.status) {
    return records.filter((r) => r.status === filters.status);
  }

  return records;
};

const getClientById = async (id) => {
  try {
    const record = await base(TABLES.CLIENTS).find(id);
    return {
      id: record.id,
      ...record.fields,
    };
  } catch (error) {
    console.error('Error fetching client:', error);
    return null;
  }
};

const createClient = async (data) => {
  try {
    const record = await base(TABLES.CLIENTS).create([
      {
        fields: {
          name: data.name,
          email: data.email,
          slack_user_id: data.slack_user_id,
          project: data.project || '',
          status: data.status || 'Active',
          created_at: new Date().toISOString(),
        },
      },
    ]);
    return {
      id: record[0].id,
      ...record[0].fields,
    };
  } catch (error) {
    console.error('Error creating client:', error);
    throw error;
  }
};

const updateClient = async (id, data) => {
  try {
    const record = await base(TABLES.CLIENTS).update([
      {
        id,
        fields: data,
      },
    ]);
    return {
      id: record[0].id,
      ...record[0].fields,
    };
  } catch (error) {
    console.error('Error updating client:', error);
    throw error;
  }
};

const deleteClient = async (id) => {
  try {
    await base(TABLES.CLIENTS).destroy([id]);
    return { success: true };
  } catch (error) {
    console.error('Error deleting client:', error);
    throw error;
  }
};

// Surveys operations
const getSurveys = async (filters = {}) => {
  const records = [];
  const query = base(TABLES.SURVEYS).select({
    view: 'Grid view',
  });

  await query.eachPage((pageRecords, fetchNextPage) => {
    pageRecords.forEach((record) => {
      records.push({
        id: record.id,
        ...record.fields,
      });
    });
    fetchNextPage();
  });

  if (filters.status) {
    return records.filter((r) => r.status === filters.status);
  }

  return records;
};

const getSurveyById = async (id) => {
  try {
    const record = await base(TABLES.SURVEYS).find(id);
    return {
      id: record.id,
      ...record.fields,
    };
  } catch (error) {
    console.error('Error fetching survey:', error);
    return null;
  }
};

const createSurvey = async (data) => {
  try {
    const record = await base(TABLES.SURVEYS).create([
      {
        fields: {
          survey_name: data.survey_name,
          question_1: data.question_1 || '',
          question_1_type: data.question_1_type || 'Text',
          question_2: data.question_2 || '',
          question_2_type: data.question_2_type || 'Text',
          question_3: data.question_3 || '',
          question_3_type: data.question_3_type || 'Text',
          status: data.status || 'Draft',
          created_at: new Date().toISOString(),
        },
      },
    ]);
    return {
      id: record[0].id,
      ...record[0].fields,
    };
  } catch (error) {
    console.error('Error creating survey:', error);
    throw error;
  }
};

const updateSurvey = async (id, data) => {
  try {
    const record = await base(TABLES.SURVEYS).update([
      {
        id,
        fields: data,
      },
    ]);
    return {
      id: record[0].id,
      ...record[0].fields,
    };
  } catch (error) {
    console.error('Error updating survey:', error);
    throw error;
  }
};

const deleteSurvey = async (id) => {
  try {
    await base(TABLES.SURVEYS).destroy([id]);
    return { success: true };
  } catch (error) {
    console.error('Error deleting survey:', error);
    throw error;
  }
};

// Responses operations
const getResponses = async (filters = {}) => {
  const records = [];
  const query = base(TABLES.RESPONSES).select({
    view: 'Grid view',
    sort: [{ field: 'submitted_at', direction: 'desc' }],
  });

  await query.eachPage((pageRecords, fetchNextPage) => {
    pageRecords.forEach((record) => {
      records.push({
        id: record.id,
        ...record.fields,
      });
    });
    fetchNextPage();
  });

  // Apply filters
  let filtered = records;
  if (filters.client_id) {
    filtered = filtered.filter((r) =>
      r.client_id && r.client_id.includes(filters.client_id)
    );
  }
  if (filters.survey_id) {
    filtered = filtered.filter((r) =>
      r.survey_id && r.survey_id.includes(filters.survey_id)
    );
  }

  return filtered;
};

const createResponse = async (data) => {
  try {
    const record = await base(TABLES.RESPONSES).create([
      {
        fields: {
          client_id: data.client_id ? [data.client_id] : [],
          survey_id: data.survey_id ? [data.survey_id] : [],
          answer_1: data.answer_1 || '',
          answer_2: data.answer_2 || '',
          answer_3: data.answer_3 || '',
          sentiment: data.sentiment || 'Neutral',
          submitted_at: new Date().toISOString(),
          response_time_seconds: data.response_time_seconds || 0,
        },
      },
    ]);
    return {
      id: record[0].id,
      ...record[0].fields,
    };
  } catch (error) {
    console.error('Error creating response:', error);
    throw error;
  }
};

// Schedules operations
const getSchedules = async (filters = {}) => {
  const records = [];
  const query = base(TABLES.SCHEDULES).select({
    view: 'Grid view',
  });

  await query.eachPage((pageRecords, fetchNextPage) => {
    pageRecords.forEach((record) => {
      records.push({
        id: record.id,
        ...record.fields,
      });
    });
    fetchNextPage();
  });

  if (filters.status) {
    return records.filter((r) => r.status === filters.status);
  }

  return records;
};

const createSchedule = async (data) => {
  try {
    const record = await base(TABLES.SCHEDULES).create([
      {
        fields: {
          survey_id: data.survey_id ? [data.survey_id] : [],
          client_ids: data.client_ids || [],
          frequency: data.frequency || 'Weekly',
          day_of_week: data.day_of_week || 'Monday',
          time: data.time || '09:00',
          next_run: data.next_run || new Date().toISOString(),
          status: data.status || 'Active',
        },
      },
    ]);
    return {
      id: record[0].id,
      ...record[0].fields,
    };
  } catch (error) {
    console.error('Error creating schedule:', error);
    throw error;
  }
};

const updateSchedule = async (id, data) => {
  try {
    const record = await base(TABLES.SCHEDULES).update([
      {
        id,
        fields: data,
      },
    ]);
    return {
      id: record[0].id,
      ...record[0].fields,
    };
  } catch (error) {
    console.error('Error updating schedule:', error);
    throw error;
  }
};

const deleteSchedule = async (id) => {
  try {
    await base(TABLES.SCHEDULES).destroy([id]);
    return { success: true };
  } catch (error) {
    console.error('Error deleting schedule:', error);
    throw error;
  }
};

module.exports = {
  // Clients
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,

  // Surveys
  getSurveys,
  getSurveyById,
  createSurvey,
  updateSurvey,
  deleteSurvey,

  // Responses
  getResponses,
  createResponse,

  // Schedules
  getSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
};
