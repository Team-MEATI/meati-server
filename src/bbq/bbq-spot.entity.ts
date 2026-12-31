import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum Hotplate {
  SINGLE = 'single', // 철판 1개
  DOUBLE = 'double', // 철판 2개
}

@Entity()
export class BbqSpot {
  @PrimaryGeneratedColumn()
  id!: number;

  // 원본 데이터의 번호. 데이터를 다시 넣어도 중복되지 않게 함
  @Column({ length: 50, unique: true, select: false })
  sourceId!: string;

  @Column({ length: 50 })
  city!: string;

  @Column({ length: 100 })
  name!: string; // 공원 이름

  @Column({ type: 'varchar', length: 50, nullable: true })
  suburb!: string | null; // 동네

  @Column({ type: 'varchar', length: 300, nullable: true })
  locationHint!: string | null; // 자세한 위치 설명(영어)

  @Column({ type: 'varchar', length: 10, nullable: true })
  hotplate!: Hotplate | null; // 원본에 정보가 없으면 null

  @Column({ default: false })
  isAccessible!: boolean; // 휠체어 이용자 등을 고려한 시설

  @Column('double')
  latitude!: number;

  @Column('double')
  longitude!: number;
}
