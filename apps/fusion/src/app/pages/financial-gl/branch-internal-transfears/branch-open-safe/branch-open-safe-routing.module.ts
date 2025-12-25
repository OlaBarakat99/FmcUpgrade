import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchOpenSafeComponent } from './branch-open-safe.component';

const routes: Routes = [{ path: '', component: BranchOpenSafeComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchOpenSafeRoutingModule {}
