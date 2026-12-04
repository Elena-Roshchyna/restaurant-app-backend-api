import { Injectable } from '@nestjs/common';
import { GuestsRepository } from './guests.repository.js';
import { GuestsMapper } from './dto/guests.mapper.js';
import { Guest } from './guest.entity.js';
import { GuestDto } from './dto/guest.dto.js';
import { GuestSaveDto } from './dto/guest.save-dto.js';
import { EntityNotFoundException } from '../exceptions/entity-not-found.exception.js';
import { EntitySaveException } from '../exceptions/entity-save.exception.js';

@Injectable()
export class GuestsService {
  constructor(
    private readonly repository: GuestsRepository,
    private readonly mapper: GuestsMapper,
  ) {}

  async findAll(): Promise<GuestDto[]> {
    const guests: Guest[] = await this.repository.findAll();
    return this.mapper.mapEntityListToDtoList(guests);
  }

  // Вспомогательный метод для других сервисов: возвращает Entity
  async findEntityById(id: number): Promise<Guest> {
    const guest: Guest | null = await this.repository.findById(id);

    if (!guest) {
      throw new EntityNotFoundException('Guest', id);
    }

    return guest;
  }

  async findById(id: number): Promise<GuestDto> {
    const guest: Guest = await this.findEntityById(id);
    return this.mapper.mapEntityToDto(guest);
  }

  async create(saveDto: GuestSaveDto): Promise<GuestDto> {
    if (await this.repository.isPhoneExists(saveDto.phone)) {
      throw new EntitySaveException('Guest', 'phone');
    }

    if (await this.repository.isEmailExists(saveDto.email)) {
      throw new EntitySaveException('Guest', 'email');
    }

    const entity: Guest = this.mapper.mapDtoToEntity(saveDto);
    const saved: Guest = await this.repository.save(entity);
    return this.mapper.mapEntityToDto(saved);
  }
}
