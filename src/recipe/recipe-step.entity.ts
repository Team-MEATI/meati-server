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

  @Column()
  recipeId!: number;

  @ManyToOne(() => Recipe, (recipe) => recipe.steps, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipeId' })
  recipe!: Recipe;
}