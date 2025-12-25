import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CancelPaymentsRoutingModule } from './cancel-payments-routing.module';
import { CancelPaymentsComponent } from './cancel-payments.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [CancelPaymentsComponent],
  imports: [
    CommonModule,
    CancelPaymentsRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class CancelPaymentsModule {}
