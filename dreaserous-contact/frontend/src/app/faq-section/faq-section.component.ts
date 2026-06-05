import { Component, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../services/api.service';
import { Faq } from '../models/faq.model';

@Component({
  selector: 'app-faq-section',
  templateUrl: './faq-section.component.html',
  styleUrls: ['./faq-section.component.css']
})
export class FaqSectionComponent implements OnInit {
  faqs: Faq[] = [];
  filtered: Faq[] = [];
  query = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadFaqs();
  }

  async loadFaqs() {
    try {
      this.faqs = await firstValueFrom(this.api.getFaqs());
      this.filtered = [...this.faqs];
    } catch (err) {
      console.error(err);
    }
  }

  onSearch() {
    const q = this.query.trim().toLowerCase();
    if (!q) { this.filtered = [...this.faqs]; return; }
    this.filtered = this.faqs.filter(f => (f.question + f.answer).toLowerCase().includes(q));
  }

  toggle(item: Faq) {
    item.open = !item.open;
  }
}
