import { Entity, PrimaryColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { PollOption } from './poll-option.entity';

@Entity('polls')
export class Poll {
  @PrimaryColumn()
  id: string;

  @Column()
  name: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ default: false })
  ended: boolean;

  @OneToMany(() => PollOption, option => option.poll, { cascade: true })
  options: PollOption[];
}