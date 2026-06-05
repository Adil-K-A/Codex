// Minimal rxjs mock for unit testing.

export class Observable<T> {
  constructor(private _subscribe: (subscriber: any) => void) {}
  subscribe(next?: any, error?: any, complete?: any) {}
  toPromise() { return Promise.resolve(null); }
}

export function of(...args: any[]) {
  return {
    subscribe: (fn: any) => fn && fn(args.length === 1 ? args[0] : args),
    toPromise: () => Promise.resolve(args.length === 1 ? args[0] : args),
  };
}

export function throwError(err: any) {
  return {
    subscribe: (_next: any, errorFn: any) => errorFn && errorFn(err),
    toPromise: () => Promise.reject(err),
  };
}
