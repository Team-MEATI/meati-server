import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '../user/user.entity';
import { MeatCut } from '../meat-cut/meat-cut.entity';

@Entity()
export class ScanRecord {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  // 인식에 실패했거나 우리 DB에 없는 부위면 null
  @Column({ type: 'int', nullable: true })
  meatCutId!: number | null;

  @ManyToOne(() => MeatCut, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'meatCutId' })
  meatCut!: MeatCut | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  cutNameEn!: string | null; // 라벨에서 읽은 이름 그대로

  @Column({ type: 'varchar', length: 20, nullable: true })
  feeding!: string | null; // Grass Fed, Grain Fed

  @Column({ type: 'int', nullable: true })
  weightG!: number | null;

  @Column({ type: 'double', nullable: true })
  priceAud!: number | null;

  @Column({ type: 'double', nullable: true })
  pricePerKgAud!: number | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl!: string | null; // 라벨 사진. 저장에 실패하면 null

  // 사진 삭제용 값이라 조회 결과에는 안 나오게 함
  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  imagePublicId!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}
