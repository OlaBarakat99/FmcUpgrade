import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundingInsuranceItemComponent } from './funding-insurance-item.component';
import { AddEditFundingInsuranceItemComponent } from './add-edit-funding-insurance-item/add-edit-funding-insurance-item.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [
  { path: '', component: FundingInsuranceItemComponent },
  {
    path: 'add',
    component: AddEditFundingInsuranceItemComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.PRODUCTS_FUNDING_INSURANCE_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditFundingInsuranceItemComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.PRODUCTS_FUNDING_INSURANCE_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditFundingInsuranceItemComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.PRODUCTS_FUNDING_INSURANCE_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundingInsuranceItemRoutingModule {}
