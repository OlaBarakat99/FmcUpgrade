import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundingDisbursementRoutingModule } from './funding-disbursement-routing.module';
import { FundingDisbursementComponent } from './funding-disbursement.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { TreeTableModule } from 'primeng/treetable';
import { FundingDisbursementModalComponent } from './funding-disbursement-modal/funding-disbursement-modal.component';

@NgModule({
  declarations: [FundingDisbursementComponent,FundingDisbursementModalComponent],
  imports: [
    CommonModule,
    FundingDisbursementRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
    TreeTableModule,
  ],
})
export class FundingDisbursementModule {}
