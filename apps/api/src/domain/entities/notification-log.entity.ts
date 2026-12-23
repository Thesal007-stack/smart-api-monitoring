import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Incident } from './incident.entity.js';
import { NotificationChannel } from './notification-channel.entity.js';
import { NotificationLogStatus } from './notification-log-status.enum.js';

@Entity('notification_logs')
export class NotificationLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => NotificationChannel, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'channel_id' })
  channel!: NotificationChannel;

  @ManyToOne(() => Incident, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'incident_id' })
  incident!: Incident | null;

  @Column({ type: 'enum', enum: NotificationLogStatus })
  status!: NotificationLogStatus;

  @Column({ type: 'varchar', nullable: true })
  externalMessageId!: string | null;

  @Column({ type: 'text', nullable: true })
  errorMessage!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}