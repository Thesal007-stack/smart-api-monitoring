import { ConfigService } from '@nestjs/config';
import { type AxiosInstance } from 'axios';
export type TelegramSendResult = {
    ok: true;
    messageId: string;
} | {
    ok: false;
    errorMessage: string;
};
export declare class TelegramNotifierService {
    private readonly config;
    private readonly logger;
    private readonly http;
    constructor(config: ConfigService, http?: AxiosInstance);
    getDefaultBotToken(): string | undefined;
    sendMessage(botToken: string, chatId: string, text: string): Promise<TelegramSendResult>;
}
