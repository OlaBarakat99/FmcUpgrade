import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FinancialPoliciesRoutingModule } from './financial-policies-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { FundingInsuranceItemComponent } from './funding-insurance-item/funding-insurance-item.component';

@NgModule({
  declarations: [FundingInsuranceItemComponent],
  imports: [
    CommonModule,
    FinancialPoliciesRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [],
})
export class FinancialPoliciesModule {}
