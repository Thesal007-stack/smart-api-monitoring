import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MonitoredService } from './service.entity.js';

@Entity('monitoring_results')
@Index('IDX_monitoring_results_service_checked_at', ['service', 'checkedAt'])
export class MonitoringResult {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => MonitoredService, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'service_id' })
  service!: MonitoredService;

  @Column({ type: 'timestamptz' })
  checkedAt!: Date;

  @Column({ type: 'boolean' })
  success!: boolean;

  @Column({ type: 'int', nullable: true })
  statusCode!: number | null;

  @Column({ type: 'int' })
  responseTimeMs!: number;

  @Column({ type: 'text', nullable: true })
  errorMessage!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}