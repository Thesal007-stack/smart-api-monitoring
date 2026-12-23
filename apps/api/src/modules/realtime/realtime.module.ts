import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { RealtimePublisher } from './realtime.publisher.js';
import { RealtimeResolver } from './realtime.resolver.js';

@Module({
  imports: [AuthModule],
  providers: [RealtimeResolver, RealtimePublisher],
  exports: [RealtimePublisher],
})
export class RealtimeModule {}