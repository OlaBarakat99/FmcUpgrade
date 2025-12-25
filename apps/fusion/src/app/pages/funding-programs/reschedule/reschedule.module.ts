import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { RescheduleComponent } from './reschedule.component';
import { RescheduleRoutingModule } from './reschedule-routing.module';

@NgModule({
  declarations: [RescheduleComponent],
  imports: [
    CommonModule,
    RescheduleRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class RescheduleModule {}