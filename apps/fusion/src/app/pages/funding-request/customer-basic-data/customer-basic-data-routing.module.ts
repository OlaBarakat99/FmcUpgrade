import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditCustomerBasicDataComponent } from './add-edit-customer-basic-data/add-edit-customer-basic-data.component';
import { CustomerBasicDataComponent } from './customer-basic-data.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [
  { path: '', component: CustomerBasicDataComponent },
  {
    path: 'add',
    component: AddEditCustomerBasicDataComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.FUNDING_REQUESTS_CUSTOMER_BASIC_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditCustomerBasicDataComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.FUNDING_REQUESTS_CUSTOMER_BASIC_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditCustomerBasicDataComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.FUNDING_REQUESTS_CUSTOMER_BASIC_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CustomerBasicDataRoutingModule {}
