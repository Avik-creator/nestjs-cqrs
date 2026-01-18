import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Poll } from './poll.entity';

@Entity('poll_options')
export class PollOption {
  @PrimaryColumn()
  id: string;

  @Column()
  pollId: string;

  @Column()
  option: string;

  @Column({ default: 0 })
  votes: number;

  @ManyToOne(() => Poll, poll => poll.options, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pollId' })
  poll: Poll;
}