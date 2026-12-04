import { Injectable } from '@nestjs/common';
import { DishesRepository } from './dishes.repository.js';
import { DishesMapper } from './dto/dishes.mapper.js';
import { Dish } from './dish.entity.js';
import { DishDto } from './dto/dish.dto.js';
import { DishSaveDto } from './dto/dish.save-dto.js';
import { EntityNotFoundException } from '../exceptions/entity-not-found.exception.js';
import { EntitySaveException } from '../exceptions/entity-save.exception.js';
import { DishNotAvailableException } from './exceptions/dish-not-available.exception.js';

@Injectable()
export class DishesService {
  constructor(
    private readonly repository: DishesRepository,
    private readonly mapper: DishesMapper,
  ) {}

  async findAll(): Promise<DishDto[]> {
    const dishes: Dish[] = await this.repository.findAllAvailable();
    return this.mapper.mapEntityListToDtoList(dishes);
  }

  // Вспомогательный метод для других сервисов: возвращает Entity.

  async findEntityById(id: number): Promise<Dish> {
    const dish: Dish | null = await this.repository.findById(id);

    if (!dish) {
      throw new EntityNotFoundException('Dish', id);
    }

    return dish;
  }

  // Блюдо, которое можно заказать: оно существует и есть в меню
  async findAvailableEntityById(id: number): Promise<Dish> {
    const dish: Dish = await this.findEntityById(id);

    if (!dish.available) {
      throw new DishNotAvailableException(id);
    }

    return dish;
  }

  async findById(id: number): Promise<DishDto> {
    const dish: Dish = await this.findEntityById(id);
    return this.mapper.mapEntityToDto(dish);
  }

  async create(saveDto: DishSaveDto): Promise<DishDto> {
    if (await this.repository.isNameExists(saveDto.name)) {
      throw new EntitySaveException('Dish', 'name');
    }

    const entity: Dish = this.mapper.mapDtoToEntity(saveDto);
    const saved: Dish = await this.repository.save(entity);
    return this.mapper.mapEntityToDto(saved);
  }
}

