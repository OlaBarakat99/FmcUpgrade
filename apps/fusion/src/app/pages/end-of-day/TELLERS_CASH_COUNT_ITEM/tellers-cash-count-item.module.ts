import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TellersCashCountRoutingModule } from './tellers-cash-count-item-routing.module';
import { TellersCashCountItemComponent } from './tellers-cash-count-item.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { NgCircleProgressModule } from 'ng-circle-progress';
@NgModule({
  declarations: [TellersCashCountItemComponent],
  imports: [
    CommonModule,
    SharedFusionModule,
    UiComponentsModule,
    NgCircleProgressModule.forRoot(),
    TellersCashCountRoutingModule,
  ],
  exports: [TellersCashCountItemComponent],
})
export class TellersCashCountItemModule {}
