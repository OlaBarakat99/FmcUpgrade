import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RightExecutionRoutingModule } from './right-execution-routing.module';
import { RightExecutionComponent } from './right-execution.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [RightExecutionComponent],
  imports: [
    CommonModule,
    RightExecutionRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class RightExecutionModule {}
