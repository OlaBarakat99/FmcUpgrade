import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchCashTransComponent } from './branch-cash-trans.component';

const routes: Routes = [
  { path: '', component: BranchCashTransComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchCashTransRoutingModule {}
