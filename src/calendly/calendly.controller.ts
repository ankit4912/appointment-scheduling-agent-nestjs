import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { CalendlyService } from './calendly.service';
import { BookAppointmentDto } from './dto/get-calendly.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Calendly')
@Controller('calendly')
export class CalendlyController {
  constructor(private readonly calendlyService: CalendlyService) {}

  @Get('availability')
  @ApiOperation({
    summary: 'Get available appointment slots',
    description:
      'Returns available time slots for a given date and appointment type.',
  })
  @ApiResponse({
    status: 200,
    description: 'Availability fetched successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid date or appointment type.',
  })
  async availability(
    @Query('date') date: string,
    @Query('appointment_type') appointment_type: string,
  ) {
    return this.calendlyService.getAvailability(date, appointment_type);
  }

  @Post('book')
  @ApiOperation({
    summary: 'Book an appointment',
    description:
      'Creates an appointment using the provided details such as date, time, and patient information.',
  })
  @ApiResponse({ status: 201, description: 'Appointment booked successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid appointment data.' })
  async book(@Body() body: BookAppointmentDto) {
    return this.calendlyService.book(body);
  }
}
