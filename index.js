export const requireLogin = (req, res, next) =>
  req.session.user ? next() : res.status(401).json({ message: 'Please log in' });

// Express 5 sends errors thrown in async handlers here
export function errorHandler(err, req, res, next) {
  let status = err.status || 500, message = err.message;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) { status = 409; message = 'This record already exists'; }
  if (status === 500) { console.error(err); message = 'Server error'; }
  res.status(status).json({ message });
}
export const fail = (status, message) => Object.assign(new Error(message), { status });
