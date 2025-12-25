import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundingProgramsRoutingModule } from './funding-programs-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FundingProgramsRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class FundingProgramsModule {}
