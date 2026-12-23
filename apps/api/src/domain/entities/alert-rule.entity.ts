import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { MonitoredService } from './service.entity.js';

@Entity('alert_rules')
export class AlertRule {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @OneToOne(() => MonitoredService, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'service_id' })
  service!: MonitoredService;

  @Column({ type: 'int', default: 3 })
  consecutiveFailuresThreshold!: number;

  @Column({ type: 'int', default: 2 })
  consecutiveSuccessesToResolve!: number;

  @Column({ type: 'int', nullable: true })
  latencyThresholdMs!: number | null;

  @Column({ type: 'boolean', default: true })
  isEnabled!: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}