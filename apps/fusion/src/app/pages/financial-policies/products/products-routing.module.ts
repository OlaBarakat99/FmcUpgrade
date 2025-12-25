import { inject, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductsComponent } from './products.component';
import { ProductsAddEditComponent } from './products-add-edit/products-add-edit.component';
import { FusionAppScreens, FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';

const routes: Routes = [
  { path: '', component: ProductsComponent },
  { path: 'add', component: ProductsAddEditComponent },
  { path: 'edit/:loanType/:prodType', component: ProductsAddEditComponent },
  {
    path: 'view/:loanType/:prodType/:mode',
    component: ProductsAddEditComponent,
   
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProductsRoutingModule {}
