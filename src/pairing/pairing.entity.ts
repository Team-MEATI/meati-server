import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable } from 'typeorm';
import { MeatCut } from '../meat-cut/meat-cut.entity';

export enum PairingCategory {
  SAUCE = 'sauce', // 소스
  SIDE = 'side', // 가니쉬·곁들임
  DRINK = 'drink', // 음료
}

export interface MartInfo {
  mart: string; // Woolworths, Coles 등
  priceAud: number | null;
  tip: string | null; // 매장에서 찾는 위치
}

@Entity()
export class Pairing {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 20 })
  category!: PairingCategory;

  @Column()
  nameKr!: string;

  @Column({ unique: true })
  nameEn!: string;

  @Column('text')
  description!: string; // 왜 어울리는지

  @Column({ type: 'text', nullable: true })
  tasteNote!: string | null; // 맛 특징

  // 음료 맛 특징(1~5). 음료가 아니면 null
  @Column({ type: 'int', nullable: true })
  body!: number | null; // 바디감

  @Column({ type: 'int', nullable: true })
  sweetness!: number | null; // 당도

  @Column({ type: 'int', nullable: true })
  acidity!: number | null; // 산도

  @Column({ default: false })
  isAlcohol!: boolean; // true면 앱에서 "만 18세 이상" 표시

  @Column({ type: 'double', nullable: true })
  priceAud!: number | null; // 대표 가격. 가격대 필터에 사용

  @Column({ type: 'json', nullable: true })
  marts!: MartInfo[] | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl!: string | null;

  // 어울리는 부위
  @ManyToMany(() => MeatCut)
  @JoinTable({ name: 'pairing_meat_cut' })
  meatCuts!: MeatCut[];
}
