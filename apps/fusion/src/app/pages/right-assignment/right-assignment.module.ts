import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RightAssignmentRoutingModule } from './right-assignment-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RightAssignmentRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class RightAssignmentModule {}
