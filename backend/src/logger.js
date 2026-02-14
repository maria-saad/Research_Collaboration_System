const { createLogger, format, transports } = require('winston');

const isProd = process.env.NODE_ENV === 'production';
const logLevel = process.env.LOG_LEVEL || 'info';

// هل نكتب على ملف؟ (لازم تكون "true")
const fileEnabled =
  String(process.env.LOG_FILE_ENABLED).toLowerCase() === 'true';
const logFilePath = process.env.LOG_FILE_PATH || '/var/log/rcs/app.log';

// --- Formats ---
const consoleFormat = format.combine(
  format.timestamp(),
  format.errors({ stack: true }),
  format.printf(({ level, message, timestamp, ...meta }) => {
    const metaStr =
      meta && Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaStr}`;
  })
);

// هذا هو المهم لـ ELK: كل سطر JSON مستقل (NDJSON)
const jsonFormat = format.combine(
  format.timestamp(),
  format.errors({ stack: true }),
  format.json()
);

// --- Transports ---
const activeTransports = [];

// Console: readable في dev، وJSON في production (اختياري، بس خليته منظم)
activeTransports.push(
  new transports.Console({
    format: isProd ? jsonFormat : consoleFormat,
  })
);

// File: دائماً JSON عشان Filebeat يقدر يقرأه صح
if (fileEnabled) {
  activeTransports.push(
    new transports.File({
      filename: logFilePath,
      format: jsonFormat,
      handleExceptions: true,
    })
  );
}

const logger = createLogger({
  level: logLevel,
  transports: activeTransports,
  exitOnError: false,
});

module.exports = { logger };
