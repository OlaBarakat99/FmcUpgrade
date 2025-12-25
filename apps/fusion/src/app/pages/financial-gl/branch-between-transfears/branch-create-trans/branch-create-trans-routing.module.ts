import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchCreateTransComponent } from './branch-create-trans.component';

const routes: Routes = [
  { path: '', component: BranchCreateTransComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchCreateTransRoutingModule {}
