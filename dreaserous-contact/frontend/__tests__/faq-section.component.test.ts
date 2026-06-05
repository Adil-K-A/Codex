import { FaqSectionComponent } from '../src/app/faq-section/faq-section.component';

function createComponent(): FaqSectionComponent {
  const mockApi: any = {
    getFaqs: jest.fn().mockReturnValue({
      toPromise: () =>
        Promise.resolve([
          { id: 1, question: 'What is Dreaserous?', answer: 'A studio.', display_order: 1 },
          { id: 2, question: 'How to contact?', answer: 'Use the form.', display_order: 2 },
          { id: 3, question: 'Pricing info?', answer: 'Contact us for pricing details.', display_order: 3 },
        ]),
    }),
  };
  return new FaqSectionComponent(mockApi);
}

function createComponentWithError(): FaqSectionComponent {
  const mockApi: any = {
    getFaqs: jest.fn().mockReturnValue({
      toPromise: () => Promise.reject(new Error('Network error')),
    }),
  };
  return new FaqSectionComponent(mockApi);
}

describe('FaqSectionComponent', () => {
  describe('loadFaqs', () => {
    it('should populate faqs and filtered arrays', async () => {
      const comp = createComponent();
      await comp.loadFaqs();
      expect(comp.faqs.length).toBe(3);
      expect(comp.filtered.length).toBe(3);
    });

    it('should handle API errors gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const comp = createComponentWithError();
      await comp.loadFaqs();
      expect(comp.faqs.length).toBe(0);
      expect(comp.filtered.length).toBe(0);
      consoleSpy.mockRestore();
    });
  });

  describe('onSearch', () => {
    it('should filter FAQs by query matching question', async () => {
      const comp = createComponent();
      await comp.loadFaqs();

      comp.query = 'Dreaserous';
      comp.onSearch();
      expect(comp.filtered.length).toBe(1);
      expect(comp.filtered[0].question).toBe('What is Dreaserous?');
    });

    it('should filter FAQs by query matching answer', async () => {
      const comp = createComponent();
      await comp.loadFaqs();

      comp.query = 'pricing';
      comp.onSearch();
      expect(comp.filtered.length).toBe(1);
      expect(comp.filtered[0].id).toBe(3);
    });

    it('should be case-insensitive', async () => {
      const comp = createComponent();
      await comp.loadFaqs();

      comp.query = 'dreaserous';
      comp.onSearch();
      expect(comp.filtered.length).toBe(1);
    });

    it('should reset filtered list when query is empty', async () => {
      const comp = createComponent();
      await comp.loadFaqs();

      comp.query = 'Dreaserous';
      comp.onSearch();
      expect(comp.filtered.length).toBe(1);

      comp.query = '';
      comp.onSearch();
      expect(comp.filtered.length).toBe(3);
    });

    it('should reset filtered list when query is whitespace-only', async () => {
      const comp = createComponent();
      await comp.loadFaqs();

      comp.query = '   ';
      comp.onSearch();
      expect(comp.filtered.length).toBe(3);
    });

    it('should return empty when no FAQs match', async () => {
      const comp = createComponent();
      await comp.loadFaqs();

      comp.query = 'zzzznonexistent';
      comp.onSearch();
      expect(comp.filtered.length).toBe(0);
    });
  });

  describe('toggle', () => {
    it('should set open to true when initially undefined', () => {
      const comp = createComponent();
      const item: any = { question: 'Q', answer: 'A' };
      comp.toggle(item);
      expect(item.open).toBe(true);
    });

    it('should toggle open from true to false', () => {
      const comp = createComponent();
      const item: any = { question: 'Q', answer: 'A', open: true };
      comp.toggle(item);
      expect(item.open).toBe(false);
    });

    it('should toggle open from false to true', () => {
      const comp = createComponent();
      const item: any = { question: 'Q', answer: 'A', open: false };
      comp.toggle(item);
      expect(item.open).toBe(true);
    });
  });

  describe('ngOnInit', () => {
    it('should call loadFaqs on init', () => {
      const comp = createComponent();
      const spy = jest.spyOn(comp, 'loadFaqs').mockResolvedValue(undefined);
      comp.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });
  });
});
