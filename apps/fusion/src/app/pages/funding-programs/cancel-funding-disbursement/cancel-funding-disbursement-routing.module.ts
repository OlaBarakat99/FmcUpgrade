import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CancelFundingDisbursementComponent } from './cancel-funding-disbursement.component';

const routes: Routes = [{ path: '', component: CancelFundingDisbursementComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CancelFundingDisbursementRoutingModule {}
