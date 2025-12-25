import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditCurrencyComponent } from './add-edit-currency/add-edit-currency.component';
import { CurrencyComponent } from './currency.component';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';

const routes: Routes = [
  { path: '', component: CurrencyComponent },
  {
    path: 'add',
    component: AddEditCurrencyComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_CURRENCY_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditCurrencyComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_CURRENCY_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditCurrencyComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_CURRENCY_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CurrencyRoutingModule {}
