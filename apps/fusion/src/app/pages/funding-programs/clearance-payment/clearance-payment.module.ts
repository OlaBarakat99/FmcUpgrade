import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClearancePaymentRoutingModule } from './clearance-payment-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { ClearancePaymentComponent } from './clearance-payment.component';

@NgModule({
  declarations: [ClearancePaymentComponent],
  imports: [
    CommonModule,
    ClearancePaymentRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class ClearancePaymentModule {}
