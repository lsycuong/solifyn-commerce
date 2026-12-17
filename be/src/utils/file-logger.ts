import { ConsoleLogger, Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

@Injectable()
export class FileLogger extends ConsoleLogger {
  private logDir = path.resolve(process.cwd(), 'logs');
  private errorLogPath: string;
  private combinedLogPath: string;

  constructor(context?: string) {
    super(context || 'App');
    this.ensureLogDir();
    
    const hostname = os.hostname();
    const suffix = process.env.NODE_ENV === 'production' && hostname ? `-${hostname}` : '';
    this.errorLogPath = path.join(this.logDir, `error${suffix}.log`);
    this.combinedLogPath = path.join(this.logDir, `combined${suffix}.log`);
  }

  private ensureLogDir() {
    try {
      if (!fs.existsSync(this.logDir)) {
        fs.mkdirSync(this.logDir, { recursive: true });
      }
    } catch (err) {
      console.error('Failed to create logs directory:', err);
    }
  }

  private writeToFile(filePath: string, level: string, message: string, stack?: string) {
    try {
      const timestamp = new Date().toISOString(); // UTC format
      const context = this.context ? `[${this.context}] ` : '';
      let logLine = `[${timestamp}] [${level.toUpperCase()}] ${context}${message}\n`;
      if (stack) {
        logLine += `Stack Trace:\n${stack}\n`;
      }
      fs.appendFile(filePath, logLine, 'utf8', (err) => {
        if (err) {
          console.error(`Failed to write log to ${filePath}:`, err);
        }
      });
    } catch (err) {
      console.error('Error in FileLogger writeToFile:', err);
    }
  }

  log(message: any, ...optionalParams: any[]) {
    super.log(message, ...optionalParams);
    const msgStr = typeof message === 'object' ? JSON.stringify(message) : String(message);
    this.writeToFile(this.combinedLogPath, 'info', msgStr);
  }

  error(message: any, stack?: string, context?: string) {
    super.error(message, stack, context);
    const msgStr = typeof message === 'object' ? JSON.stringify(message) : String(message);
    
    let resolvedStack = stack;
    if (!resolvedStack && arguments[1] instanceof Error) {
      resolvedStack = arguments[1].stack;
    }
    
    this.writeToFile(this.combinedLogPath, 'error', msgStr, resolvedStack);
    this.writeToFile(this.errorLogPath, 'error', msgStr, resolvedStack);
  }

  warn(message: any, ...optionalParams: any[]) {
    super.warn(message, ...optionalParams);
    const msgStr = typeof message === 'object' ? JSON.stringify(message) : String(message);
    this.writeToFile(this.combinedLogPath, 'warn', msgStr);
  }

  debug(message: any, ...optionalParams: any[]) {
    super.debug(message, ...optionalParams);
    if (process.env.NODE_ENV !== 'production') {
      const msgStr = typeof message === 'object' ? JSON.stringify(message) : String(message);
      this.writeToFile(this.combinedLogPath, 'debug', msgStr);
    }
  }
}
