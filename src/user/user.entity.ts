import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  password: string;

  @Column()
  nickname: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  language!: string; // ko, ja, zh, en

  @Column({ nullable: true })
  preferredDoneness!: string; // rare, medium_rare, medium, well_done

  @Column({ type: 'json', nullable: true })
  preferredMarts!: string[];

  @Column({ default: false })
  onboardingCompleted!: boolean;

  @Column({ unique: true, nullable: true })
  googleId: string;
}
