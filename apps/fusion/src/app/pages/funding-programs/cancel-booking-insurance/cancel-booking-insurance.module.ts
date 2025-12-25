import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CancelBookingInsuranceRoutingModule } from './cancel-booking-insurance-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { CancelBookingInsuranceModalComponent } from './cancel-booking-insurance-modal/cancel-booking-insurance-modal.component';
import { CancelBookingInsuranceComponent } from './cancel-booking-insurance.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [CancelBookingInsuranceComponent, CancelBookingInsuranceModalComponent],
  imports: [
    CancelBookingInsuranceRoutingModule,
    CommonModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class CancelBookingInsuranceModule {}
