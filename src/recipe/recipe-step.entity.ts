import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Recipe } from './recipe.entity';

@Entity()
export class RecipeStep {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  stepOrder!: number;

  @Column('text')
  description!: string;

  @Column({ nullable: true })
  imageUrl!: string;

  // null이면 모든 도구 공통, 값이 있으면 그 도구 전용 단계
  @Column({ type: 'varchar', length: 20, nullable: true })
  tool!: string | null;

  @Column()
  recipeId!: number;

  @ManyToOne(() => Recipe, (recipe) => recipe.steps, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipeId' })
  recipe!: Recipe;
}
