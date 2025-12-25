import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EarlyPaymentRoutingModule } from './early-payment-routing.module';
import { EarlyPaymentComponent } from './early-payment.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [EarlyPaymentComponent],
  imports: [
    CommonModule,
    EarlyPaymentRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class EarlyPaymentModule {}
