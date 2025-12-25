import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MerchantProductsComponent } from './merchant-products.component';
import { MerchantProductsAddEditComponent } from './merchant-products-add-edit/merchant-products-add-edit.component';

const routes: Routes = [
  { path: '', component: MerchantProductsComponent },
  { path: 'add', component: MerchantProductsAddEditComponent },
  { path: 'edit/:id', component: MerchantProductsAddEditComponent },
  { path: 'view/:id/:mode', component: MerchantProductsAddEditComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MerchantProductsRoutingModule {}
