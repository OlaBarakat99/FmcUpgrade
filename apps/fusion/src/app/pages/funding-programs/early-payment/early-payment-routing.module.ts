import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EarlyPaymentComponent } from './early-payment.component';

const routes: Routes = [{ path: '', component: EarlyPaymentComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EarlyPaymentRoutingModule {}
