import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CancelPaymentsComponent } from './cancel-payments.component';

const routes: Routes = [{ path: '', component: CancelPaymentsComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CancelPaymentsRoutingModule {}
