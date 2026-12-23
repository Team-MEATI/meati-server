import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { MeatCut } from '../meat-cut/meat-cut.entity';
import { CookingTool } from '../meat-cut/cooking-tool.enum';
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
  cookingTime!: number; // 기본 조리 시간(분)

  // 도구별 조리 시간(분). 예: { pan: 15, oven: 35 }. 도구 선택이 없는 레시피는 null
  @Column({ type: 'json', nullable: true })
  toolTimes!: Partial<Record<CookingTool, number>> | null;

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
