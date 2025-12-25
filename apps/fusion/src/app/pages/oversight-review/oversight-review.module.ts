import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OversightReviewRoutingModule } from './oversight-review-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { LoanOfficeServiceTransferModule } from './loan-office-service-transfer/loan-office-service-transfer.module';
import { ProvisionLayersModule } from './provision-layers/provision-layers.module';
import { RisksModule } from './risks/risks.module';
import { BranchServiceTransferModule } from './branch-service-transfer/branch-service-transfer.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    OversightReviewRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
    LoanOfficeServiceTransferModule,
    BranchServiceTransferModule,
    ProvisionLayersModule,
    RisksModule,
  ],
})
export class OversightReviewModule {}
