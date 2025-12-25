import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClearancePaymentComponent } from './clearance-payment.component';

const routes: Routes = [{ path: '', component: ClearancePaymentComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClearancePaymentRoutingModule {}
