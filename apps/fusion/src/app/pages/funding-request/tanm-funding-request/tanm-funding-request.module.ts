import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TanmFundingRequestRoutingModule } from './tanm-funding-request-routing.module';
import { TanmFundingRequestComponent } from './tanm-funding-request.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [TanmFundingRequestComponent],
  imports: [
    CommonModule,
    TanmFundingRequestRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class TanmFundingRequestModule {}
