import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CalendlyService {
  private logger = new Logger(CalendlyService.name);
  private useMock = process.env.USE_MOCK_CALENDLY === 'true';
  private mockSchedule: any = {};

  constructor() {
    // load sample schedule
    const p = path.join(process.cwd(), 'src', 'data', 'doctor_schedule.json');
    this.mockSchedule = JSON.parse(fs.readFileSync(p, 'utf-8'));
  }

  async getAvailability(date: string, appointmentType = 'consultation') {
    const doc = this.mockSchedule['doctor_1'];
    if (!doc) return { date, available_slots: [] };

    const dur = this.appointmentDuration(appointmentType);
    type Slot = { start_time: string; end_time: string; available: boolean };
    const slots: Slot[] = [];
    const [startH, startM] = doc.working_hours.start.split(':').map(Number);
    const [endH, endM] = doc.working_hours.end.split(':').map(Number);
    let cursor = startH * 60 + startM;
    const end = endH * 60 + endM;

    while (cursor + dur <= end) {
      const sh = Math.floor(cursor / 60)
        .toString()
        .padStart(2, '0');
      const sm = (cursor % 60).toString().padStart(2, '0');
      const eh = Math.floor((cursor + dur) / 60)
        .toString()
        .padStart(2, '0');
      const em = ((cursor + dur) % 60).toString().padStart(2, '0');
      const start = `${sh}:${sm}`;
      const endt = `${eh}:${em}`;
      const conflict = (doc.appointments || []).some(
        (a) => a.date === date && a.start === start,
      );
      slots.push({ start_time: start, end_time: endt, available: !conflict });
      cursor += dur;
    }

    return { date, available_slots: slots };
  }

  appointmentDuration(type: string) {
    switch ((type || '').toLowerCase()) {
      case 'followup':
        return 15;
      case 'physical':
        return 45;
      case 'specialist':
        return 60;
      default:
        return 30;
    }
  }

  async book(payload: any) {
    const { date, start_time, appointment_type, patient, reason } = payload;
    const avail = await this.getAvailability(date, appointment_type);
    const slot = avail.available_slots.find((s) => s.start_time === start_time);
    if (!slot || !slot.available) {
      return { status: 'failed', reason: 'slot_unavailable' };
    }

    this.mockSchedule['doctor_1'].appointments.push({
      date,
      start: start_time,
      end: slot.end_time,
    });
    const bookingId = `APPT-${uuidv4().split('-')[0].toUpperCase()}`;
    return {
      booking_id: bookingId,
      status: 'confirmed',
      confirmation_code: bookingId.slice(-6),
      details: { appointment_type, date, start_time, patient, reason },
    };
  }
}
