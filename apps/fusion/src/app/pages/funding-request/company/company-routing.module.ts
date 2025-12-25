import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditCompanyComponent } from './add-edit-company/add-edit-company.component';
import { CompanyComponent } from './company.component';

const routes: Routes = [
  { path: '', component: CompanyComponent },
  { path: 'add', component: AddEditCompanyComponent },
  { path: 'edit/:id', component: AddEditCompanyComponent },
  { path: 'view/:id/:mode', component: AddEditCompanyComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CompanyRoutingModule {}
