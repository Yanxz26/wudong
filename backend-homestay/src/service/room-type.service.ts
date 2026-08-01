import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository, In } from 'typeorm';
import { RoomTypeEntity } from '../entity/room-type.entity';

@Provide()
export class RoomTypeService {
  @InjectEntityModel(RoomTypeEntity)
  roomTypeRepo: Repository<RoomTypeEntity>;

  async listByHomestay(homestayId: number) {
    return this.roomTypeRepo.find({
      where: { homestayId, isDeleted: 0 },
      order: { sortOrder: 'ASC' },
    });
  }

  async detail(id: number) {
    return this.roomTypeRepo.findOne({ where: { id, isDeleted: 0 } });
  }

  async create(data: Partial<RoomTypeEntity>) {
    const roomType = this.roomTypeRepo.create(data);
    return this.roomTypeRepo.save(roomType);
  }

  async update(id: number, data: Partial<RoomTypeEntity>) {
    const roomType = await this.roomTypeRepo.findOne({ where: { id, isDeleted: 0 } });
    if (!roomType) return null;
    Object.assign(roomType, data);
    return this.roomTypeRepo.save(roomType);
  }

  async softDelete(id: number) {
    const roomType = await this.roomTypeRepo.findOne({ where: { id, isDeleted: 0 } });
    if (!roomType) return null;
    roomType.isDeleted = 1;
    return this.roomTypeRepo.save(roomType);
  }

  async findByMerchant(homestayIds: number[], roomTypeId: number) {
    return this.roomTypeRepo.findOne({
      where: { id: roomTypeId, homestayId: In(homestayIds), isDeleted: 0 },
    });
  }
}
