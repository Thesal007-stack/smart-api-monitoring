import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { NotificationChannelType } from './notification-channel-type.enum.js';
import { User } from './user.entity.js';

@Entity('notification_channels')
export class NotificationChannel {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'varchar', nullable: true })
  label!: string | null;

  @Column({ type: 'enum', enum: NotificationChannelType })
  type!: NotificationChannelType;

  @Column({ type: 'varchar' })
  chatId!: string;

  /** Encrypted Telegram bot token (see credentials-crypto). */
  @Column({ type: 'text' })
  botTokenEncrypted!: string;

  @Column({ type: 'boolean', default: true })
  isEnabled!: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}