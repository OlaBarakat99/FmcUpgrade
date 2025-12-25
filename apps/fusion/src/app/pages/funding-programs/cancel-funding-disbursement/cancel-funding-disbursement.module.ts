import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { TreeTableModule } from 'primeng/treetable';
import { CancelFundingDisbursementComponent } from './cancel-funding-disbursement.component';
import { CancelFundingDisbursementModalComponent } from './cancel-funding-disbursement-modal/cancel-funding-disbursement-modal.component';
import { CancelFundingDisbursementRoutingModule } from './cancel-funding-disbursement-routing.module';

@NgModule({
  declarations: [CancelFundingDisbursementComponent,CancelFundingDisbursementModalComponent],
  imports: [
    CommonModule,
    CancelFundingDisbursementRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
    TreeTableModule,
  ],
})
export class CancelFundingDisbursementModule {}
