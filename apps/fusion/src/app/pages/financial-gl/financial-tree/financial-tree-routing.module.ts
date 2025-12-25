import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditFinancialTreeComponent } from './add-edit-financial-tree/add-edit-financial-tree.component';
import { FinancialTreeComponent } from './financial-tree.component';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsService } from 'ngx-permissions';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { AddEditGlKindComponent } from './add-edit-gl-kind/add-edit-gl-kind.component';

const routes: Routes = [
  { path: '', component: FinancialTreeComponent },
  {
    path: 'add',
    component: AddEditFinancialTreeComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_FINANCIAL_TREE_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditFinancialTreeComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_FINANCIAL_TREE_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditFinancialTreeComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_FINANCIAL_TREE_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
  {
    path: 'gl-kind/:id',
    component: AddEditGlKindComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_FINANCIAL_TREE_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FinancialTreeRoutingModule {}
