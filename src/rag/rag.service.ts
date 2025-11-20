import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import path from 'path';

@Injectable()
export class RagService {
  private docs: any[] = [];
  constructor() {
    const p = path.join(process.cwd(), 'src', 'data', 'clinic_info.json');
    this.docs = JSON.parse(fs.readFileSync(p, 'utf-8'));
  }

  answer(query: string) {
    const q = query.toLowerCase();
    const hits = this.docs.filter((d) => {
      const t = (d.title + ' ' + d.text).toLowerCase();
      return q.split(/\s+/).some((w) => w.length > 3 && t.includes(w));
    });

    if (hits.length === 0) {
      return this.docs
        .slice(0, 2)
        .map((d) => `${d.title}: ${d.text}`)
        .join('\n\n');
    }

    return hits.map((d) => `${d.title}: ${d.text}`).join('\n\n');
  }
}
