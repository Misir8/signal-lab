import * as os from 'node:os';
import { LoggerService } from '@nestjs/common';
import clc, { Format as CLCFormat } from 'cli-color';
import { LOGGER_LEVEL, NODE_ENV, OBSERVABILITY } from 'config';
import { createLogger, format, transports, Logger } from 'winston';
import LokiTransport from 'winston-loki';
import type { Format } from 'logform';

export type TLogLevel = 'verbose' | 'debug' | 'info' | 'warn' | 'error';

type Loggable = string | number | object;
export class AppLogger implements LoggerService {
  private readonly logger: Logger;

  private readonly color: { [key in TLogLevel]: CLCFormat } = {
    debug: clc.blue,
    verbose: clc.magenta,
    info: clc.green,
    warn: clc.yellow,
    error: clc.red,
  };

  constructor(private readonly ctx: string) {
    const lokiEnabled = OBSERVABILITY.LOKI.ENABLED && OBSERVABILITY.LOKI.HOST;

    this.logger = createLogger({
      format: format.json(),
      defaultMeta: {
        ctx,
        service: this.getServiceName(),
        environment: NODE_ENV,
      },
      transports: [
        new transports.Console({
          level: LOGGER_LEVEL,
          format: this.getConsoleLogFormat(),
        }),
        ...(lokiEnabled
          ? [
              new LokiTransport({
                host: OBSERVABILITY.LOKI.HOST,
                labels: {
                  app: 'signal-lab',
                  service: this.getServiceName(),
                  environment: NODE_ENV,
                },
                json: true,
                format: format.json(),
                replaceTimestamp: true,
                onConnectionError: (err) =>
                  console.error('Loki connection error:', err),
              }),
            ]
          : []),
        ...(NODE_ENV === 'production'
          ? [
              new transports.File({
                level: 'debug',
                filename: `logs/${this.getServiceName()}.log`,
                format: this.getFileLogFormat(),
              }),
            ]
          : []),
      ],
    });
  }

  private getLogGroupName(): string {
    return `${this.getServiceName()}`;
  }

  private getLogStreamName(): string {
    return `${this.getServiceName()}-${NODE_ENV}-${os.hostname()}`;
  }

  /**
   * Print full info in readable format during development
   */
  private customFormat(): Format {
    return format.printf((info) => {
      const { level, message, timestamp, ctx, service, durationMs } = info;
      const lvl = level as TLogLevel;

      const ts =
        typeof timestamp === 'string' || typeof timestamp === 'number'
          ? String(timestamp)
          : '';
      const svc =
        typeof service === 'string' || typeof service === 'number'
          ? String(service)
          : 'unknown';
      const context =
        typeof ctx === 'string' || typeof ctx === 'number'
          ? String(ctx)
          : 'unknown';

      let log = `${ts} [${svc}] ${this.color[lvl](level)} [${context}]: `;

      if (typeof message === 'object' && message !== null && 'msg' in message) {
        const msgObj = message as Record<string, unknown>;
        const { msg, ...rest } = msgObj;
        log += `${this.color[lvl](String(msg))}`;
        if (durationMs !== undefined) {
          log += ` +${((durationMs as number) / 1000).toFixed(3)}s`;
        }
        if (Object.keys(rest).length) {
          log += `\n${JSON.stringify(rest, null, 2)}`;
        }
      } else {
        log +=
          typeof message === 'string'
            ? message
            : `\n${JSON.stringify(message, null, 2)}`;
      }
      return log;
    });
  }

  private getServiceName(): string {
    if (!process.mainModule) {
      return 'test.service';
    }
    const module = process.mainModule.filename;
    if (module.endsWith('/node_modules/typeorm/cli.js')) {
      return 'typeorm-cli';
    }
    if (module.endsWith('/libs/console/src/main.ts')) {
      return 'cli';
    }
    const match = module.match(/.*\/([a-z-]+)\/main\.js/);
    return match ? match[1] : '';
  }

  /**
   * Print all logs as string in the console during developmnet
   */
  private getConsoleLogFormat(): Format {
    return format.combine(format.timestamp(), this.customFormat());
  }

  /**
   * Print as json messages in file
   */
  private getFileLogFormat(): Format {
    return format.combine(format.timestamp(), format.json());
  }

  log(message: Loggable): void {
    this.logger.info(this.formatMessage(message));
  }

  error(message: Loggable, trace?: string): void {
    this.logger.error({
      ...this.formatMessage(message),
      trace,
    });
  }

  warn(message: Loggable): void {
    this.logger.warn(this.formatMessage(message));
  }

  debug(message: Loggable): void {
    this.logger.debug(this.formatMessage(message));
  }

  verbose(message: Loggable): void {
    this.logger.verbose(this.formatMessage(message));
  }

  timer(message: Loggable): (additional?: object) => void {
    const timer = this.logger.startTimer();
    return (additional?: object): void => {
      timer.done({
        message: { ...this.formatMessage(message), ...additional },
        ...this.logger.defaultMeta,
      });
    };
  }

  private formatMessage(message: Loggable): object {
    return typeof message !== 'object' ? { msg: message } : message;
  }
}
