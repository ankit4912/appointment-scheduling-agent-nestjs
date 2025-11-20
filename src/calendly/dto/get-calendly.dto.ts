import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  ValidateNested,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class PatientDto {
  @ApiProperty({
    example: 'Ankit Pawar',
    description: 'Full name of the patient',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'test@example.com',
    description: 'Email address of the patient',
  })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: '+910987654321',
    description: 'Phone number of the patient',
  })
  @IsString()
  @IsNotEmpty()
  phone: string;
}

export class BookAppointmentDto {
  @ApiProperty({
    example: 'consultation',
    enum: ['consultation', 'followup', 'physical', 'specialist'],
    description: 'Type of appointment',
  })
  @IsString()
  @IsNotEmpty()
  appointment_type: 'consultation' | 'followup' | 'physical' | 'specialist';

  @ApiProperty({
    example: '2025-11-21',
    description: 'Date of the appointment (YYYY-MM-DD)',
  })
  @IsString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({
    example: '10:00',
    description: 'Start time of the appointment (HH:MM)',
  })
  @IsString()
  @IsNotEmpty()
  start_time: string;

  @ApiProperty({ type: PatientDto, description: 'Patient information' })
  @ValidateNested()
  @Type(() => PatientDto)
  patient: PatientDto;

  @ApiProperty({
    example: 'Annual checkup',
    description: 'Reason for the appointment',
  })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
