import { Body, Controller, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dtos/create-customer.dto';

@ApiTags('customers')
@Controller('customers')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Create or update a customer by email' })
  createOrFindCustomer(@Body() dto: CreateCustomerDto) {
    return this.customerService.createOrFindCustomer(dto);
  }
}
