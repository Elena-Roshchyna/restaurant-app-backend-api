import { OrderStatus } from '../enums/order-status.enum.js';
import { HttpException, HttpStatus } from '@nestjs/common';


export class OrderClosedException extends HttpException {
  constructor(id: number, status: OrderStatus) {
    super(
      `Order with id ${id} is closed for changes, its status is ${status}`,
      HttpStatus.CONFLICT,
    );
  }
}