type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogContext {
  [key: string]: unknown;
}

class Logger {
  private format(level: LogLevel, message: string, context?: LogContext): string {
    return JSON.stringify({
      level: level.toUpperCase(),
      timestamp: new Date().toISOString(),
      message,
      ...(context || {}),
    });
  }

  info(message: string, context?: LogContext): void {
    console.log(this.format('info', message, context));
  }

  warn(message: string, context?: LogContext): void {
    console.warn(this.format('warn', message, context));
  }

  error(message: string, context?: LogContext): void {
    console.error(this.format('error', message, context));
  }

  debug(message: string, context?: LogContext): void {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(this.format('debug', message, context));
    }
  }
}

export const logger = new Logger();
