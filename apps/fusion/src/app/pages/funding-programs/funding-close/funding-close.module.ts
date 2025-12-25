import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundingCloseRoutingModule } from './funding-close-routing.module';
import { FundingCloseComponent } from './funding-close.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [FundingCloseComponent],
  imports: [
    CommonModule,
    FundingCloseRoutingModule,
    UiComponentsModule,
    SharedFusionModule
  ],
})
export class FundingCloseModule {}
