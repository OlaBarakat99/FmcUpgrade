import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditBranchComponent } from './add-edit-branch/add-edit-branch.component';
import { BranchesComponent } from './branches.component';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { BranchRolesComponent } from './branch-roles/branch-roles.component';

const routes: Routes = [
  { path: '', component: BranchesComponent },
  {
    path: 'add',
    component: AddEditBranchComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.ADMIN_SETTING_BRANCHES_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditBranchComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.ADMIN_SETTING_BRANCHES_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditBranchComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.ADMIN_SETTING_BRANCHES_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
  {
    path: 'br-roles/:id',
    component: BranchRolesComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.ADMIN_SETTING_BRANCHES_ITEM,
          FusionScreenRoles.BR_ROLES
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchesRoutingModule {}
