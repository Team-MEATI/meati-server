import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, Unique } from 'typeorm';
import { User } from '../user/user.entity';
import { Pairing } from './pairing.entity';

@Entity()
@Unique(['userId', 'pairingId'])
export class PairingBookmark {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column()
  pairingId!: number;

  @ManyToOne(() => Pairing, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pairingId' })
  pairing!: Pairing;

  @CreateDateColumn()
  createdAt!: Date;
}
