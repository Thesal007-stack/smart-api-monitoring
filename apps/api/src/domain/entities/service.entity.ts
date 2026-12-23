import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { serviceHeadersTransformer } from '../../shared/service-headers.transformer.js';
import { ServiceType } from './service-type.enum.js';
import { User } from './user.entity.js';

@Entity('services')
export class MonitoredService {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'enum', enum: ServiceType })
  type!: ServiceType;

  @Column({ type: 'varchar' })
  url!: string;

  @Column({ type: 'varchar', default: 'GET' })
  method!: string;

  @Column({ type: 'jsonb', nullable: true, transformer: serviceHeadersTransformer })
  headers!: Record<string, string> | null;

  @Column({ type: 'text', nullable: true })
  body!: string | null;

  @Column({ type: 'text', nullable: true })
  graphqlQuery!: string | null;

  @Column({ type: 'int', default: 60 })
  intervalSeconds!: number;

  @Column({ type: 'int', default: 10_000 })
  timeoutMs!: number;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}