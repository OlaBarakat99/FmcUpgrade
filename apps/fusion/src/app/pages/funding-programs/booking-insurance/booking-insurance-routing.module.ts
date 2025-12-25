import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingInsuranceComponent } from './booking-insurance.component';

const routes: Routes = [{ path: '', component: BookingInsuranceComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BookingInsuranceRoutingModule {}
