import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchCloseSafeComponent } from './branch-close-safe.component';

const routes: Routes = [
  { path: '', component: BranchCloseSafeComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchCloseSafeRoutingModule {}
