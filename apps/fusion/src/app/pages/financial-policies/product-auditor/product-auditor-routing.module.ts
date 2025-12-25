import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductAuditorComponent } from './product-auditor.component';
import { AddEditProductAuditorComponent } from './add-edit-product-auditor/add-edit-product-auditor.component';

const routes: Routes = [
  { path: '', component: ProductAuditorComponent },
  { path: 'add', component: AddEditProductAuditorComponent },
  { path: 'edit/:prodType/:loanType', component: AddEditProductAuditorComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProductAuditorRoutingModule {}
