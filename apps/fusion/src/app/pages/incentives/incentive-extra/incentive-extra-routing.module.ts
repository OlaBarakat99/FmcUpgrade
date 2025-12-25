import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IncentiveExtraComponent } from './incentive-extra.component';
import { AddEditIncentiveExtraComponent } from './add-edit-incentive-extra/add-edit-incentive-extra.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { NgxPermissionsService } from 'ngx-permissions';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [
  { path: '', component: IncentiveExtraComponent },
  {
    path: 'add',
    component: AddEditIncentiveExtraComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.INCENTIVES_OTHERS_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:seq',
    component: AddEditIncentiveExtraComponent,
    canActivate: [
      async () => async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.INCENTIVES_OTHERS_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IncentiveExtraRoutingModule { }
