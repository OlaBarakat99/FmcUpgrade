import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BlackListSetupComponent } from './black-list-setup.component';
import { AddEditBlakcListSetupComponent } from './add-edit-blakc-list-setup/add-edit-blakc-list-setup.component';
import { NgxPermissionsService } from 'ngx-permissions';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
const routes: Routes = [
  { path: '', component: BlackListSetupComponent },
  {
    path: 'add',
    component: AddEditBlakcListSetupComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.BLACK_LIST_SETUP_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:prodType/:loanType',
    component: AddEditBlakcListSetupComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.BLACK_LIST_SETUP_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  
  {
    path: 'view/:prodType/:loanType/:mode',
    component: AddEditBlakcListSetupComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.BLACK_LIST_SETUP_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BlackListSetupRoutingModule { }
