var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var TelegramNotifierService_1;
import { Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
const TELEGRAM_API_BASE = 'https://api.telegram.org';
let TelegramNotifierService = TelegramNotifierService_1 = class TelegramNotifierService {
    config;
    logger = new Logger(TelegramNotifierService_1.name);
    http;
    constructor(config, http) {
        this.config = config;
        this.http =
            http ??
                axios.create({
                    baseURL: TELEGRAM_API_BASE,
                    timeout: 15_000,
                    validateStatus: () => true,
                });
    }
    getDefaultBotToken() {
        return this.config.get('TELEGRAM_BOT_TOKEN')?.trim() || undefined;
    }
    async sendMessage(botToken, chatId, text) {
        const path = `/bot${botToken}/sendMessage`;
        try {
            const response = await this.http.post(path, {
                chat_id: chatId,
                text,
            });
            if (response.data.ok && response.data.result?.message_id != null) {
                return { ok: true, messageId: String(response.data.result.message_id) };
            }
            const errorMessage = response.data.description ?? `HTTP ${response.status}`;
            this.logger.warn(`Telegram sendMessage failed: ${errorMessage}`);
            return { ok: false, errorMessage };
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Telegram request failed';
            this.logger.warn(`Telegram sendMessage error: ${errorMessage}`);
            return { ok: false, errorMessage };
        }
    }
};
TelegramNotifierService = TelegramNotifierService_1 = __decorate([
    Injectable(),
    __param(1, Optional()),
    __metadata("design:paramtypes", [ConfigService, Function])
], TelegramNotifierService);
export { TelegramNotifierService };
//# sourceMappingURL=telegram-notifier.service.js.map