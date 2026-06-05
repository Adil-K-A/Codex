import { ContactFormComponent } from '../src/app/contact-form/contact-form.component';
import { FormBuilder } from '@angular/forms';
import { of, throwError } from 'rxjs';

// Minimal rxjs stubs
jest.mock('rxjs', () => ({
  of: (v: any) => ({ toPromise: () => Promise.resolve(v) }),
  throwError: (e: any) => ({ toPromise: () => Promise.reject(e) }),
}));

function createComponent(apiOverrides: any = {}) {
  const fb = new FormBuilder();
  const mockApi: any = {
    postContact: jest.fn().mockReturnValue({
      toPromise: () => Promise.resolve({ success: true, id: 1, created_at: new Date().toISOString() }),
    }),
    ...apiOverrides,
  };
  return new ContactFormComponent(fb, mockApi);
}

describe('ContactFormComponent', () => {
  describe('form initialization', () => {
    it('should create the form with expected controls', () => {
      const comp = createComponent();
      expect(comp.form.get('name')).toBeTruthy();
      expect(comp.form.get('email')).toBeTruthy();
      expect(comp.form.get('subject')).toBeTruthy();
      expect(comp.form.get('message')).toBeTruthy();
    });

    it('should default subject to General', () => {
      const comp = createComponent();
      expect(comp.form.value.subject).toBe('General');
    });

    it('should initialize status as empty string', () => {
      const comp = createComponent();
      expect(comp.status).toBe('');
    });

    it('should initialize sending as false', () => {
      const comp = createComponent();
      expect(comp.sending).toBe(false);
    });
  });

  describe('onSubmit – validation', () => {
    it('should mark all fields touched and return when form is invalid', async () => {
      const comp = createComponent();
      // form is invalid because required fields are empty
      comp.form.invalid = true;
      const spy = jest.spyOn(comp.form, 'markAllAsTouched');
      await comp.onSubmit();
      expect(spy).toHaveBeenCalled();
      expect(comp.sending).toBe(false);
    });
  });

  describe('onSubmit – success', () => {
    it('should set sending to true then false after completion', async () => {
      jest.useFakeTimers();
      const comp = createComponent();
      comp.form.invalid = false;
      comp.form.get('name')!.setValue('Test');
      comp.form.get('email')!.setValue('test@example.com');
      comp.form.get('message')!.setValue('Hello World!');

      const promise = comp.onSubmit();
      expect(comp.sending).toBe(true);
      await promise;
      expect(comp.sending).toBe(false);
      jest.useRealTimers();
    });

    it('should show success status after successful submission', async () => {
      jest.useFakeTimers();
      const comp = createComponent();
      comp.form.invalid = false;
      await comp.onSubmit();
      expect(comp.status).toContain('sent successfully');
      jest.useRealTimers();
    });

    it('should reset the form after successful submission', async () => {
      jest.useFakeTimers();
      const comp = createComponent();
      comp.form.invalid = false;
      const resetSpy = jest.spyOn(comp.form, 'reset');
      await comp.onSubmit();
      expect(resetSpy).toHaveBeenCalledWith({ subject: 'General' });
      jest.useRealTimers();
    });

    it('should clear status after 5 seconds', async () => {
      jest.useFakeTimers();
      const comp = createComponent();
      comp.form.invalid = false;
      await comp.onSubmit();
      expect(comp.status).not.toBe('');
      jest.advanceTimersByTime(5000);
      expect(comp.status).toBe('');
      jest.useRealTimers();
    });
  });

  describe('onSubmit – failure', () => {
    it('should show failure status on API error', async () => {
      jest.useFakeTimers();
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const comp = createComponent({
        postContact: jest.fn().mockReturnValue({
          toPromise: () => Promise.reject(new Error('Server down')),
        }),
      });
      comp.form.invalid = false;
      await comp.onSubmit();
      expect(comp.status).toContain('Failed');
      expect(comp.sending).toBe(false);
      consoleSpy.mockRestore();
      jest.useRealTimers();
    });
  });

  describe('ngOnInit', () => {
    it('should be callable without error', () => {
      const comp = createComponent();
      expect(() => comp.ngOnInit()).not.toThrow();
    });
  });
});
