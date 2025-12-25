import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchServiceTransferComponent } from './branch-service-transfer.component';

const routes: Routes = [{ path: '', component: BranchServiceTransferComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchServiceTransferRoutingModule {}
