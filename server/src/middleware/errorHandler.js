export default function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const requestedStatus = error.statusCode ?? error.status;
  const statusCode =
    Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus <= 599
      ? requestedStatus
      : 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  const message =
    statusCode >= 500
      ? 'Internal server error'
      : typeof error.publicMessage === 'string'
        ? error.publicMessage
        : 'Request could not be processed';

  res.status(statusCode).json({ error: { message } });
}
