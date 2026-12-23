import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class MeatCut {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nameEn: string;

  @Column()
  nameKr: string;

  @Column('text')
  description: string;

  @Column('text')
  cookingUse: string;

  @Column({ nullable: true })
  productionType: string;

  @Column({ type: 'text', nullable: true })
  msaInfo: string;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ default: true })
  timerSupported!: boolean;

}