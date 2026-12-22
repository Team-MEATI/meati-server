import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, Unique } from 'typeorm';
import { User } from '../user/user.entity';

@Entity()
@Unique(['userId', 'name'])
export class UserIngredient {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ length: 50 })
  name!: string;

  @Column({ nullable: true })
  category!: string; // 채소, 양념 등

  @Column({ nullable: true })
  quantity!: string; // "2개", "300g"처럼 자유롭게

  @Column({ nullable: true })
  storage!: string; // fridge, freezer, room

  @CreateDateColumn()
  createdAt!: Date;
}
