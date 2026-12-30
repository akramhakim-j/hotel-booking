import { Body, Controller, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dtos/create-customer.dto';

@ApiTags('customers')
@Controller('customers')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @ApiOperation({
    summary: 'Create or update a customer',
    description:
      'Creates a customer using the supplied email address, or updates the existing customer with that email. The first name, last name, and phone number are saved in either case.',
  })
  @ApiCreatedResponse({
    description: 'The created or updated customer record.',
  })
  createOrFindCustomer(@Body() dto: CreateCustomerDto) {
    return this.customerService.createOrFindCustomer(dto);
  }
}
