// Minimal HttpClient mock for unit testing services.

export class HttpClient {
  get(_url: string): any { return { toPromise: () => Promise.resolve([]) }; }
  post(_url: string, _body: any): any { return { toPromise: () => Promise.resolve({}) }; }
}
