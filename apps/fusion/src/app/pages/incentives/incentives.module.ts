import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IncentivesRoutingModule } from './incentives-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    IncentivesRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class IncentivesModule { }
