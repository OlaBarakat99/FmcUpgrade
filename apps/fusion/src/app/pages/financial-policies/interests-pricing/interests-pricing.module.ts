import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InterestsPricingRoutingModule } from './interests-pricing-routing.module';
import { AddEditInterestsPricingComponent } from './add-edit-interests-pricing/add-edit-interests-pricing.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { InterestsPricingComponent } from './interests-pricing.component';

@NgModule({
  declarations: [InterestsPricingComponent, AddEditInterestsPricingComponent],
  imports: [
    CommonModule,
    InterestsPricingRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class InterestsPricingModule {}
