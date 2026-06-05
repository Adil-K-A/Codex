// Minimal Angular core mocks for unit testing component logic.

export function Component(_meta: any): ClassDecorator {
  return (target: any) => target;
}

export function Injectable(_meta?: any): ClassDecorator {
  return (target: any) => target;
}

export function NgModule(_meta?: any): ClassDecorator {
  return (target: any) => target;
}

export interface OnInit {
  ngOnInit(): void;
}
