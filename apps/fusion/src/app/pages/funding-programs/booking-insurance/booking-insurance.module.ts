import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BookingInsuranceRoutingModule } from './booking-insurance-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { BookingInsuranceComponent } from './booking-insurance.component';

@NgModule({
  declarations: [BookingInsuranceComponent],
  imports: [
    CommonModule,
    BookingInsuranceRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class BookingInsuranceModule {}
