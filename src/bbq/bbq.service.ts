import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BbqSpot, Hotplate } from './bbq-spot.entity';

const DEFAULT_RADIUS_M = 3000;
const MAX_RADIUS_M = 50000;
const EARTH_RADIUS_M = 6371000;

export interface BbqFilter {
  lat?: number;
  lng?: number;
  radius?: number;
  search?: string;
  hotplate?: Hotplate;
  accessible?: boolean;
}

@Injectable()
export class BbqService {
  constructor(
    @InjectRepository(BbqSpot)
    private bbqRepository: Repository<BbqSpot>,
  ) {}

  // 위치를 보내면 반경 안의 시설을 가까운 순으로, 안 보내면 전체를 이름순으로.
  // 사용자의 위치는 거리 계산에만 쓰고 저장하지 않음
  async findAll({ lat, lng, radius, search, hotplate, accessible }: BbqFilter) {
    this.checkPosition(lat, lng, radius);

    const query = this.bbqRepository
      .createQueryBuilder('spot')
      .orderBy('spot.name', 'ASC')
      .addOrderBy('spot.id', 'ASC');
    if (search?.trim()) {
      const keyword = `%${search.trim().replace(/[\\%_]/g, '\\$&')}%`;
      query.andWhere('(spot.name LIKE :keyword OR spot.suburb LIKE :keyword)', { keyword });
    }
    if (hotplate) query.andWhere('spot.hotplate = :hotplate', { hotplate });
    if (accessible !== undefined) query.andWhere('spot.isAccessible = :accessible', { accessible });

    const spots = await query.getMany();
    if (lat === undefined || lng === undefined) {
      return spots.map((spot) => this.toResponse(spot, null));
    }
    return spots
      .map((spot) => this.toResponse(spot, distanceM(lat, lng, spot.latitude, spot.longitude)))
      .filter((spot) => spot.distanceM! <= (radius ?? DEFAULT_RADIUS_M))
      .sort((a, b) => a.distanceM! - b.distanceM!);
  }

  async findOne(id: number) {
    const spot = await this.bbqRepository.findOneBy({ id });
    if (!spot) throw new NotFoundException('바비큐 시설을 찾을 수 없습니다');
    return this.toResponse(spot, null);
  }

  private checkPosition(lat?: number, lng?: number, radius?: number) {
    if ((lat === undefined) !== (lng === undefined)) {
      throw new BadRequestException('lat과 lng는 함께 보내야 합니다');
    }
    if (lat !== undefined && !(Math.abs(lat) <= 90)) {
      throw new BadRequestException('lat은 -90~90 사이여야 합니다');
    }
    if (lng !== undefined && !(Math.abs(lng) <= 180)) {
      throw new BadRequestException('lng는 -180~180 사이여야 합니다');
    }
    if (radius !== undefined && !(radius >= 1 && radius <= MAX_RADIUS_M)) {
      throw new BadRequestException('radius는 1~50000(m) 사이여야 합니다');
    }
  }

  private toResponse(spot: BbqSpot, distance: number | null) {
    return {
      ...spot,
      distanceM: distance === null ? null : Math.round(distance),
      // 누르면 구글맵 길찾기가 열리는 주소 (API 키 필요 없음)
      directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${spot.latitude},${spot.longitude}`,
    };
  }
}

// 두 좌표 사이의 직선거리(m)
function distanceM(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}
