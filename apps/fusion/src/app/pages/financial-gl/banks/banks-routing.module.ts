import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditBanksComponent } from './add-edit-banks/add-edit-banks.component';
import { BanksComponent } from './banks.component';
import { NgxPermissionsService } from 'ngx-permissions';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';

const routes: Routes = [
  { path: '', component: BanksComponent },
  {
    path: 'add',
    component: AddEditBanksComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_BANKS_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditBanksComponent,
    canActivate: [
      async () => async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_BANKS_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditBanksComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_BANKS_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BanksRoutingModule {}
