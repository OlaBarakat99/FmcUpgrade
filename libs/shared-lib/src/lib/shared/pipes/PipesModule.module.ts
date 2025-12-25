import { ObjectKeysPipe } from './objectKey.pipe';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterPipe } from './filter.pipe';
import { SummryPipe } from './summry.pipe';
import { TimePipe } from './time.pipe';
import { ArrayIncludePipe } from './array-include.pipe';
import { Base64SanitizePipe } from './base64-sanitize.pipe';
import { CheckArrayItemPipe } from './check-array-item.pipe';
import { SanitizePipe } from './sanitize.pipe';
import { ToHoursAndMinutesPipe } from './timeHrsAndMinutes';

@NgModule({
  declarations: [
    FilterPipe,
    SummryPipe,
    TimePipe,
    ObjectKeysPipe,
    ToHoursAndMinutesPipe,
    ArrayIncludePipe,
    Base64SanitizePipe,
    CheckArrayItemPipe,
    SanitizePipe,
  ],
  imports: [CommonModule],
  exports: [
    FilterPipe,
    SummryPipe,
    TimePipe,
    ObjectKeysPipe,
    ToHoursAndMinutesPipe,
    ArrayIncludePipe,
    Base64SanitizePipe,
    CheckArrayItemPipe,
    SanitizePipe,
  ],
  providers: [],
})
export class PipesModule {}
