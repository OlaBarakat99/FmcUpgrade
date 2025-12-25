import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClearanceMainBranchPrintingComponent } from './clearance-main-branch-printing-item.component';

const routes: Routes = [{ path: '', component: ClearanceMainBranchPrintingComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClearanceMainBranchPrintingRoutingModule {}
