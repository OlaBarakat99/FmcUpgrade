import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditOrganizationComponent } from './add-edit-organization/add-edit-organization.component';
import { OrganizationComponent } from './organization.component';

const routes: Routes = [
  { path: '', component: OrganizationComponent },
  { path: 'add', component: AddEditOrganizationComponent },
  { path: 'edit/:id', component: AddEditOrganizationComponent },
  { path: 'view/:id/:mode', component: AddEditOrganizationComponent },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OrganizationRoutingModule {}
