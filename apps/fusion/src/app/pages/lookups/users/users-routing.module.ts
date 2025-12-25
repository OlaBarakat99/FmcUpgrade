import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UsersAddEditComponent } from './users-add-edit/users-add-edit.component';
import { UsersComponent } from './users.component';
import { NgxPermissionsService } from 'ngx-permissions';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';

const routes: Routes = [
  { path: '', component: UsersComponent },
  {
    path: 'add',
    component: UsersAddEditComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.ADMIN_SETTING_USERS_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: UsersAddEditComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.ADMIN_SETTING_USERS_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: UsersAddEditComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.ADMIN_SETTING_USERS_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UsersRoutingModule {}
