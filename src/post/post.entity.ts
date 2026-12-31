import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { User } from '../user/user.entity';
import { Recipe } from '../recipe/recipe.entity';
import { MeatCut } from '../meat-cut/meat-cut.entity';

export enum PostCategory {
  RECIPE = 'recipe', // 레시피 공유
  REVIEW = 'review', // 요리 후기
  TIP = 'tip', // 꿀팁
  QUESTION = 'question', // 질문
}

export enum PostSort {
  LATEST = 'latest',
  POPULAR = 'popular', // 좋아요 많은 순
}

@Entity()
export class Post {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column()
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'varchar', length: 20 })
  category!: PostCategory;

  @Column({ length: 100 })
  title!: string;

  @Column('text')
  content!: string;

  @Column({ type: 'json' })
  imageUrls!: string[]; // 최대 5장, 없으면 []

  // 글에 붙인 레시피·부위 (선택)
  @Column({ type: 'int', nullable: true })
  recipeId!: number | null;

  @ManyToOne(() => Recipe, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'recipeId' })
  recipe!: Recipe | null;

  @Column({ type: 'int', nullable: true })
  meatCutId!: number | null;

  @ManyToOne(() => MeatCut, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'meatCutId' })
  meatCut!: MeatCut | null;

  @CreateDateColumn()
  createdAt!: Date;

  @Column({ type: 'datetime', nullable: true })
  editedAt!: Date | null; // 수정한 적 없으면 null
}
