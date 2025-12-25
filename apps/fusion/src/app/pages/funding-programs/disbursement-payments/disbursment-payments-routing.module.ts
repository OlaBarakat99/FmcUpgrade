import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DisbursementPaymentsComponent } from './disbursement-payments.component';

const routes: Routes = [{ path: '', component: DisbursementPaymentsComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DisbursmentPaymentsRoutingModule {}
