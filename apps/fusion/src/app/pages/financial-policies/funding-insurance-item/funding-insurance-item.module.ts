import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundingInsuranceItemRoutingModule } from './funding-insurance-item-routing.module';
import { AddEditFundingInsuranceItemComponent } from './add-edit-funding-insurance-item/add-edit-funding-insurance-item.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [AddEditFundingInsuranceItemComponent],
  imports: [
    CommonModule,
    FundingInsuranceItemRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class FundingInsuranceItemModule {}
