import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IncidentStatus } from './incident-status.enum.js';
import { MonitoredService } from './service.entity.js';

@Entity('incidents')
@Index('IDX_incidents_service_status', ['service', 'status'])
export class Incident {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => MonitoredService, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'service_id' })
  service!: MonitoredService;

  @Column({ type: 'enum', enum: IncidentStatus })
  status!: IncidentStatus;

  @Column({ type: 'timestamptz' })
  startedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  resolvedAt!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  lastNotifiedAt!: Date | null;

  @Column({ type: 'text', nullable: true })
  lastErrorMessage!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}