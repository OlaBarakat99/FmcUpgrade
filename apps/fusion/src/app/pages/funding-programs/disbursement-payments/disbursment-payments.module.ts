import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DisbursmentPaymentsRoutingModule } from './disbursment-payments-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { DisbursementPaymentsComponent } from './disbursement-payments.component';

@NgModule({
  declarations: [DisbursementPaymentsComponent],
  imports: [
    CommonModule,
    DisbursmentPaymentsRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class DisbursmentPaymentsModule {}
