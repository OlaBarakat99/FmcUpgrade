import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CancelBookingInsuranceComponent } from './cancel-booking-insurance.component';

const routes: Routes = [{ path: '', component: CancelBookingInsuranceComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CancelBookingInsuranceRoutingModule {}
