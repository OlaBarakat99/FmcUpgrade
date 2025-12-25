import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchCancelTransComponent } from './branch-cancel-trans.component';
import { BranchCancelAddEditComponent } from './branch-cancel-add-edit/branch-cancel-add-edit.component';

const routes: Routes = [
  { path: '', component: BranchCancelTransComponent },
  { path: 'edit/:id', component: BranchCancelAddEditComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchCancelTransRoutingModule {}
