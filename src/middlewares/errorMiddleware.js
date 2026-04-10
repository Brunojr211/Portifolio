function errorMiddleware(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Erro interno';

  if (status >= 500) {
    console.error('[ERROR]', err);
  }

  res.status(status).json({ error: message });
}

module.exports = errorMiddleware;
