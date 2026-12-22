import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MonitoredService } from '../../domain/entities/service.entity.js';
import { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import { AuthModule } from '../auth/auth.module.js';
import { ServicesResolver } from './services.resolver.js';
import { ServicesService } from './services.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([MonitoredService]), forwardRef(() => AuthModule)],
  providers: [ServicesRepository, ServicesService, ServicesResolver],
  exports: [ServicesService],
})
export class ServicesModule {}