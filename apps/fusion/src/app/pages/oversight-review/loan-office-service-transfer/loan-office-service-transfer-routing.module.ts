import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoanOfficeServiceTransferComponent } from './loan-office-service-transfer.component';

const routes: Routes = [{ path: '', component: LoanOfficeServiceTransferComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LoanOfficeServiceTransferRoutingModule {}
