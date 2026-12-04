import winston from "winston";

export const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  defaultMeta: { service: "request-logging" },
  transports: [new winston.transports.File({ filename: "logs.txt" })],
});

// Field names whose values must never be written to a log (compared in lowercase)
const SENSITIVE_KEYS = new Set([
  "password",
  "newpassword",
  "token",
  "authorization",
]);

// Walks the object recursively and masks sensitive values.
// Returns a copy, so the real req.body is never modified.
const redact = (value) => {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [
        key,
        SENSITIVE_KEYS.has(key.toLowerCase()) ? "[REDACTED]" : redact(val),
      ]),
    );
  }
  return value;
};

const loggerMiddleware = (req, res, next) => {
  const start = Date.now();

  // 'finish' fires after the response is sent, so we know the final status code
  res.on("finish", () => {
    logger.info({
      message: "request",
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Date.now() - start,
      body: redact(req.body),
    });
  });

  next();
};

export default loggerMiddleware;
