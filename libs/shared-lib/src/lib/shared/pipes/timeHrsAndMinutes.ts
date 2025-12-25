import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'toHoursAndMinutes',
    standalone: false
})
export class ToHoursAndMinutesPipe implements PipeTransform {
  transform(value: number, args?: any): any {
    const totalMs = value * 1000;
    return new Date(totalMs).toISOString().slice(11, 19);
  }
  
}
