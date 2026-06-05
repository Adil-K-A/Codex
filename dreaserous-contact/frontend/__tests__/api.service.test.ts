import { ApiService } from '../src/app/services/api.service';

function createService(httpOverrides: any = {}) {
  const mockHttp: any = {
    get: jest.fn().mockReturnValue({ subscribe: jest.fn() }),
    post: jest.fn().mockReturnValue({ subscribe: jest.fn() }),
    ...httpOverrides,
  };
  return { service: new ApiService(mockHttp), http: mockHttp };
}

describe('ApiService', () => {
  describe('getFaqs', () => {
    it('should call http.get with /api/faqs', () => {
      const { service, http } = createService();
      service.getFaqs();
      expect(http.get).toHaveBeenCalledWith('/api/faqs');
    });

    it('should return an Observable', () => {
      const { service } = createService({
        get: jest.fn().mockReturnValue({ subscribe: jest.fn(), pipe: jest.fn() }),
      });
      const result = service.getFaqs();
      expect(result).toBeDefined();
      expect(result.subscribe).toBeDefined();
    });
  });

  describe('postContact', () => {
    it('should call http.post with /api/contacts and payload', () => {
      const { service, http } = createService();
      const payload = { name: 'A', email: 'a@b.com', message: 'Hi' };
      service.postContact(payload);
      expect(http.post).toHaveBeenCalledWith('/api/contacts', payload);
    });

    it('should return an Observable', () => {
      const { service } = createService({
        post: jest.fn().mockReturnValue({ subscribe: jest.fn() }),
      });
      const result = service.postContact({ name: 'Test' });
      expect(result).toBeDefined();
    });
  });

  describe('getContacts', () => {
    it('should call http.get with /api/contacts', () => {
      const { service, http } = createService();
      service.getContacts();
      expect(http.get).toHaveBeenCalledWith('/api/contacts');
    });

    it('should return an Observable', () => {
      const { service } = createService({
        get: jest.fn().mockReturnValue({ subscribe: jest.fn() }),
      });
      const result = service.getContacts();
      expect(result).toBeDefined();
    });
  });
});
