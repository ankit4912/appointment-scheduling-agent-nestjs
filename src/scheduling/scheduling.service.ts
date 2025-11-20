import { Injectable } from '@nestjs/common';
import { CalendlyService } from 'src/calendly/calendly.service';

@Injectable()
export class SchedulingService {
  constructor(private readonly calendly: CalendlyService) {}

  async createBooking(payload: any) {
    const avail = await this.calendly.getAvailability(
      payload.date,
      payload.appointment_type,
    );
    const slot = avail.available_slots.find(
      (s) => s.start_time === payload.start_time && s.available,
    );
    if (!slot) return { status: 'failed', reason: 'slot_unavailable' };
    const booking = await this.calendly.book(payload);
    return booking;
  }
}
