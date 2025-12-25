import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditInsuranceCompaniesComponent } from './add-edit-insurance-companies/add-edit-insurance-companies.component';
import { InsuranceCompaniesComponent } from './insurance-companies.component';

const routes: Routes = [
  { path: '', component: InsuranceCompaniesComponent },
  { path: 'add', component: AddEditInsuranceCompaniesComponent },
  { path: 'edit/:id', component: AddEditInsuranceCompaniesComponent },
  { path: 'view/:id/:mode', component: AddEditInsuranceCompaniesComponent },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InsuranceCompaniesRoutingModule {}
