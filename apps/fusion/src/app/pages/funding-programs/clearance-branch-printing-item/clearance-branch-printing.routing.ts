import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClearanceBranchPrintingComponent } from './clearance-branch-printing.component';

const routes: Routes = [{ path: '' ,component: ClearanceBranchPrintingComponent}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClearanceBranchPrintingRoutingModule {}
