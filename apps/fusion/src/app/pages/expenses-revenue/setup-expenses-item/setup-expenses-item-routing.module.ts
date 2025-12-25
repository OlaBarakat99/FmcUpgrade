import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SetupExpensesItemComponent } from './setup-expenses-item.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { AddEditSetupExpensesItemComponent } from './add-edit-setup-expenses-item/add-edit-setup-expenses-item.component';

const routes: Routes = [
  { path: '', component: SetupExpensesItemComponent },
  {
    path: 'add',
    component: AddEditSetupExpensesItemComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETUP_EXPENSES_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:code',
    component: AddEditSetupExpensesItemComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETUP_EXPENSES_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SetupExpensesItemRoutingModule {}
