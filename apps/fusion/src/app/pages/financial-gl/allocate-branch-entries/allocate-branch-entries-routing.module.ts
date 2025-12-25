import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AllocateBranchEntriesComponent } from './allocate-branch-entries.component';

const routes: Routes = [
  {path : "", component :AllocateBranchEntriesComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AllocateBranchEntriesRoutingModule { }
