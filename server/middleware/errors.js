import HttpError from '../utils/HttpError.js';

// Unknown /api route
export function notFound(req, res) {
  res.status(404).json({ error: 'Route not found.' });
}

// Supabase (Postgres) error codes → HTTP status + message
const dbErrors = {
  '23505': [409, 'Already exists.'],
  '22P02': [422, 'Invalid value.'],
  '23503': [422, 'Linked item does not exist.'],
  '42501': [403, 'Not allowed.'],
};

// one fonction to handle all errors
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    const body = { error: err.message };
    if (err.errors) body.errors = err.errors;
    return res.status(err.status).json(body);
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Body must be valid JSON.' });
  }

  if (dbErrors[err.code]) {
    const [status, message] = dbErrors[err.code];
    return res.status(status).json({ error: message });
  }

  console.error(err);
  res.status(500).json({ error: 'Server error.' });
}