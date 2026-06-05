// Minimal Angular forms mocks for unit testing component logic.

export class FormControl {
  value: any;
  touched = false;
  valid = true;
  invalid = false;
  errors: any = null;
  private _validators: any[];

  constructor(value: any = '', validators?: any) {
    this.value = value;
    this._validators = Array.isArray(validators) ? validators : validators ? [validators] : [];
  }

  setValue(val: any) { this.value = val; }
  markAsTouched() { this.touched = true; }
  reset(val?: any) { this.value = val !== undefined ? val : ''; this.touched = false; }
}

export class FormGroup {
  controls: { [key: string]: FormControl } = {};
  touched = false;
  valid = true;
  invalid = false;

  constructor(controls: { [key: string]: FormControl }) {
    this.controls = controls;
  }

  get(name: string): FormControl | null { return this.controls[name] || null; }
  get value(): any {
    const v: any = {};
    for (const k in this.controls) v[k] = this.controls[k].value;
    return v;
  }

  markAllAsTouched() {
    for (const k in this.controls) this.controls[k].markAsTouched();
    this.touched = true;
  }

  reset(defaults?: any) {
    for (const k in this.controls) {
      this.controls[k].reset(defaults?.[k]);
    }
    this.touched = false;
  }
}

export class FormBuilder {
  group(config: { [key: string]: any }): FormGroup {
    const controls: { [key: string]: FormControl } = {};
    for (const key in config) {
      const def = config[key];
      if (Array.isArray(def)) {
        controls[key] = new FormControl(def[0], def.length > 1 ? def[1] : undefined);
      } else {
        controls[key] = new FormControl(def);
      }
    }
    return new FormGroup(controls);
  }
}

export const Validators = {
  required: (c: any) => (c && c.value ? null : { required: true }),
  email: (c: any) => (/\S+@\S+/.test(c?.value) ? null : { email: true }),
  minLength: (min: number) => (c: any) =>
    c?.value?.length >= min ? null : { minlength: true },
};

export const ReactiveFormsModule = {};
