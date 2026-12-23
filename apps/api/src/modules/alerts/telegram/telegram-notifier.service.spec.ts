import { describe, expect, it, vi } from 'vitest';
import type { AxiosInstance } from 'axios';
import type { ConfigService } from '@nestjs/config';
import { TelegramNotifierService } from './telegram-notifier.service.js';

describe('TelegramNotifierService', () => {
  it('reads TELEGRAM_BOT_TOKEN from config', () => {
    const config = {
      get: vi.fn().mockReturnValue(' 123:ABC '),
    };
    const service = new TelegramNotifierService(config as unknown as ConfigService);
    expect(service.getDefaultBotToken()).toBe('123:ABC');
  });

  it('sendMessage returns message id on success', async () => {
    const http = {
      post: vi.fn().mockResolvedValue({
        status: 200,
        data: { ok: true, result: { message_id: 99 } },
      }),
    };
    const config = { get: vi.fn() };
    const service = new TelegramNotifierService(
      config as unknown as ConfigService,
      http as unknown as AxiosInstance,
    );

    await expect(service.sendMessage('token', 'chat', 'hello')).resolves.toEqual({
      ok: true,
      messageId: '99',
    });
    expect(http.post).toHaveBeenCalledWith(
      '/bottoken/sendMessage',
      { chat_id: 'chat', text: 'hello' },
    );
  });

  it('sendMessage surfaces Telegram API errors', async () => {
    const http = {
      post: vi.fn().mockResolvedValue({
        status: 400,
        data: { ok: false, description: 'Bad Request: chat not found' },
      }),
    };
    const config = { get: vi.fn() };
    const service = new TelegramNotifierService(
      config as unknown as ConfigService,
      http as unknown as AxiosInstance,
    );

    await expect(service.sendMessage('token', 'chat', 'hello')).resolves.toEqual({
      ok: false,
      errorMessage: 'Bad Request: chat not found',
    });
  });
});