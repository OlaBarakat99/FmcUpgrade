import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditFundingSourcesComponent } from './add-edit-funding-sources/add-edit-funding-sources.component';
import { FundingSourcesComponent } from './funding-sources.component';

const routes: Routes = [
  { path: '', component: FundingSourcesComponent },
  { path: 'add', component: AddEditFundingSourcesComponent },
  { path: 'edit/:id', component: AddEditFundingSourcesComponent },
  { path: 'view/:id/:mode', component: AddEditFundingSourcesComponent },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundingSourcesRoutingModule {}
