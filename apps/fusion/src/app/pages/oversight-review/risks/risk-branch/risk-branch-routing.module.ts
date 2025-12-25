import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RiskBranchComponent } from './risk-branch.component';

const routes: Routes = [{ path: '', component: RiskBranchComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RiskBranchRoutingModule {}
