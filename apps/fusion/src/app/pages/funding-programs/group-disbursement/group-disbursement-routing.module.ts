import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GroupDisbursementComponent } from './group-disbursement.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [
  {
    path: '',
    component: GroupDisbursementComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.GROUP_FUND_CREATE_DEBT_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GroupDisbursementRoutingModule {}
