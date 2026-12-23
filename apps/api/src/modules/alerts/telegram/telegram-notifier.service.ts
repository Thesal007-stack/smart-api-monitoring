import { Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { type AxiosInstance } from 'axios';

export type TelegramSendResult =
  | { ok: true; messageId: string }
  | { ok: false; errorMessage: string };

const TELEGRAM_API_BASE = 'https://api.telegram.org';

@Injectable()
export class TelegramNotifierService {
  private readonly logger = new Logger(TelegramNotifierService.name);
  private readonly http: AxiosInstance;

  constructor(
    private readonly config: ConfigService,
    @Optional() http?: AxiosInstance,
  ) {
    this.http =
      http ??
      axios.create({
        baseURL: TELEGRAM_API_BASE,
        timeout: 15_000,
        validateStatus: () => true,
      });
  }

  /** Token from `TELEGRAM_BOT_TOKEN` (optional until alerts are configured). */
  getDefaultBotToken(): string | undefined {
    return this.config.get<string>('TELEGRAM_BOT_TOKEN')?.trim() || undefined;
  }

  async sendMessage(
    botToken: string,
    chatId: string,
    text: string,
  ): Promise<TelegramSendResult> {
    const path = `/bot${botToken}/sendMessage`;
    try {
      const response = await this.http.post<{ ok: boolean; result?: { message_id: number }; description?: string }>(
        path,
        {
          chat_id: chatId,
          text,
        },
      );

      if (response.data.ok && response.data.result?.message_id != null) {
        return { ok: true, messageId: String(response.data.result.message_id) };
      }

      const errorMessage = response.data.description ?? `HTTP ${response.status}`;
      this.logger.warn(`Telegram sendMessage failed: ${errorMessage}`);
      return { ok: false, errorMessage };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Telegram request failed';
      this.logger.warn(`Telegram sendMessage error: ${errorMessage}`);
      return { ok: false, errorMessage };
    }
  }
}