/**
 * @module logger
 * Simple, coloured, timestamped logger for the API server.
 * Provides info / warn / error / debug levels with ISO-8601 timestamps.
 */

/** ANSI colour codes for terminal output */
const COLOURS = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
} as const;

/** Log level enum for filtering */
type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/** Numeric priority – higher = more severe */
const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/** Read the desired minimum level from NODE_ENV or LOG_LEVEL */
function resolveMinLevel(): LogLevel {
  const explicit = (process.env.LOG_LEVEL ?? '').toLowerCase();
  if (explicit in LEVEL_PRIORITY) return explicit as LogLevel;
  return process.env.NODE_ENV === 'production' ? 'info' : 'debug';
}

const MIN_LEVEL = resolveMinLevel();

/**
 * Formats the current timestamp as a short ISO-8601 string.
 * @returns formatted timestamp
 */
function timestamp(): string {
  return new Date().toISOString();
}

/**
 * Core logging function used by all level methods.
 * @param level - log severity
 * @param colour - ANSI colour for the label
 * @param label - human-readable level label
 * @param message - primary log message
 * @param meta - optional additional data to log
 */
function log(
  level: LogLevel,
  colour: string,
  label: string,
  message: string,
  meta?: unknown,
): void {
  if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[MIN_LEVEL]) return;

  const ts = `${COLOURS.dim}${timestamp()}${COLOURS.reset}`;
  const tag = `${colour}[${label}]${COLOURS.reset}`;
  const line = `${ts} ${tag} ${message}`;

  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }

  if (meta !== undefined) {
    const metaStr =
      meta instanceof Error
        ? `${meta.message}\n${meta.stack ?? ''}`
        : typeof meta === 'object'
          ? JSON.stringify(meta, null, 2)
          : String(meta);
    const stream = level === 'error' ? console.error : console.log;
    stream(`${COLOURS.dim}  ↳ ${metaStr}${COLOURS.reset}`);
  }
}

/**
 * Application logger with coloured, timestamped output.
 */
export const logger = {
  /**
   * Log a debug-level message (hidden in production by default).
   * @param message - log message
   * @param meta - optional extra data
   */
  debug(message: string, meta?: unknown): void {
    log('debug', COLOURS.magenta, 'DEBUG', message, meta);
  },

  /**
   * Log an info-level message.
   * @param message - log message
   * @param meta - optional extra data
   */
  info(message: string, meta?: unknown): void {
    log('info', COLOURS.green, 'INFO ', message, meta);
  },

  /**
   * Log a warning-level message.
   * @param message - log message
   * @param meta - optional extra data
   */
  warn(message: string, meta?: unknown): void {
    log('warn', COLOURS.yellow, 'WARN ', message, meta);
  },

  /**
   * Log an error-level message.
   * @param message - log message
   * @param meta - optional extra data (Error instances are serialised nicely)
   */
  error(message: string, meta?: unknown): void {
    log('error', COLOURS.red, 'ERROR', message, meta);
  },
};
