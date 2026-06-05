import { Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-faq-section',
  templateUrl: './faq-section.component.html',
  styleUrls: ['./faq-section.component.css']
})
export class FaqSectionComponent implements OnInit {
  faqs: any[] = [];
  filtered: any[] = [];
  query = '';
  loading = false;
  errorMessage = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadFaqs();
  }

  async loadFaqs() {
    this.loading = true;
    this.errorMessage = '';
    try {
      this.faqs = await this.api.getFaqs().toPromise();
      this.filtered = [...this.faqs];
    } catch (err: any) {
      this.errorMessage = err?.message || 'Failed to load FAQs. Please try again later.';
      console.error('FaqSectionComponent.loadFaqs error:', err);
    } finally {
      this.loading = false;
    }
  }

  onSearch() {
    const q = this.query.trim().toLowerCase();
    if (!q) { this.filtered = [...this.faqs]; return; }
    this.filtered = this.faqs.filter(f => (f.question + f.answer).toLowerCase().includes(q));
  }

  toggle(item: any) {
    item.open = !item.open;
  }
}
