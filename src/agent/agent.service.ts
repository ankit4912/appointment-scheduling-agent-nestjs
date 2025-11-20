import { Injectable } from '@nestjs/common';
import { CalendlyService } from 'src/calendly/calendly.service';
import { RagService } from 'src/rag/rag.service';
import { SchedulingService } from 'src/scheduling/scheduling.service';
@Injectable()
export class AgentService {
  private sessions: Record<string, any> = {};

  constructor(
    private readonly rag: RagService,
    private readonly calendly: CalendlyService,
    private readonly scheduling: SchedulingService,
  ) {}

  async handleMessage(userId: string, message: string) {
    const session = (this.sessions[userId] ||= { state: 'idle', data: {} });
    const msg = message.trim();
    const lower = msg.toLowerCase();

    // FAQ intent
    if (
      ['hours', 'parking', 'insurance', 'cancel', 'covid'].some((k) =>
        lower.includes(k),
      )
    ) {
      const answer = this.rag.answer(msg);
      return { type: 'faq', answer };
    }

    // Waiting for patient details
    if (session.state === 'awaiting_details') {
      const parts = msg.split(',').map((s) => s.trim());
      const [name, email, phone] = parts;
      session.data.patient = { name, email, phone };
      const booking = await this.scheduling.createBooking({
        appointment_type: session.data.appointment_type || 'consultation',
        date: session.data.date,
        start_time: session.data.start_time,
        patient: session.data.patient,
        reason: session.data.reason || 'General consultation',
      });
      session.state = 'idle';
      return { type: 'booking_confirmed', booking };
    }

    // Start booking flow
    if (
      lower.includes('book') ||
      lower.includes('appointment') ||
      lower.includes('see the doctor')
    ) {
      session.state = 'awaiting_reason';
      return {
        type: 'question',
        text: 'Sure! What is the reason for your visit? (e.g., checkup, follow-up, physical exam)',
      };
    }

    // After reason -> ask date/time preference
    if (session.state === 'awaiting_reason') {
      session.data.reason = msg;
      session.data.appointment_type = this.mapReasonToType(msg);
      session.state = 'awaiting_datepref';
      return {
        type: 'question',
        text: 'Do you have a preferred date or time? (e.g., tomorrow morning, next week afternoon)',
      };
    }

    // After date preference -> suggest slots
    if (session.state === 'awaiting_datepref') {
      const datesToCheck = this.generateDatesFromPref(msg);
      for (const d of datesToCheck) {
        const avail = await this.calendly.getAvailability(
          d,
          session.data.appointment_type,
        );
        const free = avail.available_slots.filter((s) => s.available);
        if (free.length > 0) {
          session.state = 'awaiting_slot_choice';
          session.data.date = d;
          return {
            type: 'suggestions',
            date: d,
            suggestions: free.slice(0, 5),
            explain: 'These slots match your preference.',
          };
        }
      }
      return {
        type: 'none_available',
        text: 'No slots available in the next 7 days matching your preference.',
      };
    }

    // After slot chosen -> ask patient details
    if (session.state === 'awaiting_slot_choice') {
      const chosen = msg; // naive: HH:MM format
      session.data.start_time = chosen;
      session.state = 'awaiting_details';
      return {
        type: 'question',
        text: 'Great! Please provide your full name, email, and phone (comma separated).',
      };
    }

    // Fallback
    return {
      type: 'text',
      text: "I didn't understand. I can help you book appointments or answer FAQs (hours, insurance, parking).",
    };
  }

  private mapReasonToType(reason: string) {
    const r = (reason || '').toLowerCase();
    if (r.includes('follow')) return 'followup';
    if (r.includes('physical')) return 'physical';
    if (r.includes('specialist')) return 'specialist';
    return 'consultation';
  }

  private generateDatesFromPref(pref: string): string[] {
    const dates: string[] = [];
    const today = new Date();
    for (let i = 1; i <= 7; i++) {
      const d = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + i,
      );
      dates.push(d.toISOString().slice(0, 10));
    }
    return dates;
  }
}
