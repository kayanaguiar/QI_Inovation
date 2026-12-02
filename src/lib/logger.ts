import { db } from './db';

/**
 * Níveis de log suportados pelo sistema
 * - INFO: Informações gerais sobre operações normais
 * - WARN: Avisos que não interrompem o fluxo mas merecem atenção
 * - ERROR: Erros que afetam a operação mas são recuperáveis
 * - CRITICAL: Erros críticos que requerem atenção imediata
 */
export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';

export interface LogPayload {
  [key: string]: unknown;
}

export interface LogOptions {
  email?: string;
  ip?: string;
  userAgent?: string;
}

interface LogEntry {
  event_name: string;
  level: LogLevel;
  payload: LogPayload;
  related_email?: string;
  ip_address?: string;
  user_agent?: string;
}

/**
 * Logger centralizado para salvar eventos no PostgreSQL (tabela logs)
 *
 * Uso:
 *   await logger.info('EVENT_NAME', { dados }, { email: 'user@email.com' });
 *   await logger.warn('EVENT_NAME', { dados });
 *   await logger.error('EVENT_NAME', { error: 'mensagem' });
 *   await logger.critical('EVENT_NAME', { error: 'mensagem crítica' });
 */
class Logger {
  private async save(
    level: LogLevel,
    eventName: string,
    payload: LogPayload,
    options?: LogOptions
  ): Promise<void> {
    try {
      const entry: LogEntry = {
        event_name: eventName,
        level,
        payload,
      };

      if (options?.email) {
        entry.related_email = options.email;
      }
      if (options?.ip) {
        entry.ip_address = options.ip;
      }
      if (options?.userAgent) {
        entry.user_agent = options.userAgent;
      }

      const sql = db();
      await sql`
        INSERT INTO logs (event_name, level, payload, related_email, ip_address, user_agent)
        VALUES (${entry.event_name}, ${entry.level}, ${sql.json(JSON.parse(JSON.stringify(entry.payload ?? {})))},
                ${entry.related_email ?? null}, ${entry.ip_address ?? null}, ${entry.user_agent ?? null})
      `;
    } catch (error) {
      // Nunca deixar o logging quebrar a aplicação
      console.error(`[LOGGER] Falha ao salvar log (${level}):`, error);
    }
  }

  /**
   * Log de informações gerais - operações normais do sistema
   */
  async info(eventName: string, payload: LogPayload = {}, options?: LogOptions): Promise<void> {
    await this.save('INFO', eventName, payload, options);
  }

  /**
   * Log de avisos - situações anormais mas não críticas
   */
  async warn(eventName: string, payload: LogPayload = {}, options?: LogOptions): Promise<void> {
    await this.save('WARN', eventName, payload, options);
  }

  /**
   * Log de erros - falhas recuperáveis
   */
  async error(eventName: string, payload: LogPayload = {}, options?: LogOptions): Promise<void> {
    await this.save('ERROR', eventName, payload, options);
  }

  /**
   * Log crítico - falhas graves que requerem atenção imediata
   */
  async critical(eventName: string, payload: LogPayload = {}, options?: LogOptions): Promise<void> {
    await this.save('CRITICAL', eventName, payload, options);
  }
}

// Exporta uma única instância do logger
export const logger = new Logger();
