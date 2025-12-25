import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EndOfDayProcessRoutingModule } from './eod-process-item-routing.module';
import { EodProcessItemComponent } from './eod-process-item.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { NgCircleProgressModule } from 'ng-circle-progress';
@NgModule({
  declarations: [EodProcessItemComponent],
  imports: [
    CommonModule,
    SharedFusionModule,
    UiComponentsModule,
    NgCircleProgressModule.forRoot(),
    EndOfDayProcessRoutingModule,
  ],
  exports: [EodProcessItemComponent],
})
export class EodProcessItemModule {}
