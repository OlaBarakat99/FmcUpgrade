import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundingProgServiceRoutingModule } from './funding-prog-service-transactions-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FundingProgServiceRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class FundingProgServiceModule {}
