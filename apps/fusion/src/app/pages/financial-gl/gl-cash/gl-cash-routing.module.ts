import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditGlCashComponent } from './add-edit-gl-cash/add-edit-gl-cash.component';
import { GlCashComponent } from './gl-cash.component';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { transferUsrToBrComponent } from './transfer-usr-to-br/transfer-usr-to-br.component';
import { TellerPermsComponent } from './teller-perms/teller-perms.component';

const routes: Routes = [
  { path: '', component: GlCashComponent },
  {
    path: 'transfer-usr-to-br',
    component: transferUsrToBrComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'teller-permissions',
    component: TellerPermsComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'add',
    component: AddEditGlCashComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditGlCashComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditGlCashComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GlCashRoutingModule {}
