import { Injectable } from '@nestjs/common';
import { CalendlyService } from 'src/calendly/calendly.service';
import { RagService } from 'src/rag/rag.service';
import { SchedulingService } from 'src/scheduling/scheduling.service';

@Injectable()
export class ChatService {
  private sessions: Record<string, any> = {};

  constructor(
    private readonly rag: RagService,
    private readonly calendly: CalendlyService,
    private readonly scheduling: SchedulingService,
  ) {}

  async handleMessage(userId: string, message: string) {
    const session = (this.sessions[userId] ||= { state: 'idle', data: {} });
    const msg = (message || '').trim();
    const lower = msg.toLowerCase();

    // FAQ intent (keywords)
    if (
      ['hours', 'parking', 'insurance', 'cancel', 'covid'].some((k) =>
        lower.includes(k),
      )
    ) {
      const answer = this.rag.answer(msg);
      return { type: 'faq', answer };
    }

    // If waiting for patient details (name,email,phone)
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
      session.state = 'awaiting_preference';
      return {
        type: 'question',
        text: 'Sure — what is the reason for your visit? (e.g., checkup, follow-up, physical)',
      };
    }

    // After reason -> ask date preference
    if (session.state === 'awaiting_preference') {
      session.data.reason = msg;
      session.data.appointment_type = this.mapReasonToType(msg);
      session.state = 'awaiting_datepref';
      return {
        type: 'question',
        text: 'Do you have a preferred date or preference (morning/afternoon/any)?',
      };
    }

    // After date preference -> suggest slots
    if (session.state === 'awaiting_datepref') {
      const pref = msg.toLowerCase();
      const datesToCheck = this.generateDatesFromPref(pref);
      for (const d of datesToCheck) {
        const avail = await this.calendly.getAvailability(
          d,
          session.data.appointment_type,
        );
        const free = avail.available_slots.filter((s) => s.available);
        if (free.length > 0) {
          const suggestions = free.slice(0, 5);
          session.state = 'awaiting_slot_choice';
          session.data.date = d;
          return {
            type: 'suggestions',
            date: d,
            suggestions,
            explain: 'These match your preference and clinic availability.',
          };
        }
      }
      return {
        type: 'none_available',
        text: 'No slots found matching that preference in the next 7 days. Try different dates or request a callback.',
      };
    }

    // After slot chosen -> ask for patient details
    if (session.state === 'awaiting_slot_choice') {
      const chosen = msg; // naive: HH:MM or full phrase
      session.data.start_time = chosen;
      session.state = 'awaiting_details';
      return {
        type: 'question',
        text: 'Great — please provide your full name, email, and phone separated by commas (e.g. Ankit Pawar, test@gmail.com, +910987654321)',
      };
    }

    // Fallback
    return {
      type: 'text',
      text: "Sorry, I didn't understand. I can help book appointments or answer FAQs (hours, insurance, parking).",
    };
  }

  mapReasonToType(reason: string) {
    const r = (reason || '').toLowerCase();
    if (r.includes('follow')) return 'followup';
    if (r.includes('physical')) return 'physical';
    if (r.includes('specialist')) return 'specialist';
    return 'consultation';
  }

  generateDatesFromPref(pref: string) {
    const res: string[] = [];
    const today = new Date();
    for (let i = 1; i <= 7; i++) {
      const d = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + i,
      );
      res.push(d.toISOString().slice(0, 10));
    }
    return res;
  }
}
