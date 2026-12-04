import { HttpException, HttpStatus } from '@nestjs/common';


export class DishNotAvailableException extends HttpException {
  constructor(id: number) {
    super(`Dish with id ${id} is not available`, HttpStatus.CONFLICT);
  }
}


