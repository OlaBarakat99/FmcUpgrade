import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditIssueSourceComponent } from './add-edit-issue-source/add-edit-issue-source.component';
import { IssueSourceComponent } from './issue-source.component';
import { BannedBranchesIssueSourceComponent } from './banned-branches/banned-branches.component';
import { DataBindingIssueSourceComponent } from './data-binding/data-binding.component';

const routes: Routes = [
  { path: '', component: IssueSourceComponent },
  { path: 'add', component: AddEditIssueSourceComponent },
  { path: 'edit/:providerCode', component: AddEditIssueSourceComponent },
  { path: 'view/:providerCode/:mode', component: AddEditIssueSourceComponent },
  {
    path: 'data-binding/:providerCode',
    component: DataBindingIssueSourceComponent,
  },
  {
    path: 'banned-branches/:providerCode',
    component: BannedBranchesIssueSourceComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class IssueSoruceRoutingModule {}
