import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { MeatCut } from '../meat-cut/meat-cut.entity';
import { RecipeStep } from './recipe-step.entity';

@Entity()
export class Recipe {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column({ nullable: true })
  imageUrl!: string;

  @Column()
  cookingTime!: number; // 분 단위

  @Column()
  difficulty!: string; // 쉬움, 보통, 어려움

  @Column({ type: 'text', nullable: true })
  tip!: string;

  @Column({ type: 'json' })
  ingredients!: { name: string; amount: string }[];

  @Column()
  meatCutId!: number;

  @ManyToOne(() => MeatCut)
  @JoinColumn({ name: 'meatCutId' })
  meatCut!: MeatCut;

  @OneToMany(() => RecipeStep, (step) => step.recipe)
  steps!: RecipeStep[];
}