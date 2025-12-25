import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'objectKey',
    standalone: false
})
export class ObjectKeysPipe implements PipeTransform {
  transform(value: {}): string[] {
    if (!value) {
      return [];
    }

    return Object.keys(value);
  }
}
