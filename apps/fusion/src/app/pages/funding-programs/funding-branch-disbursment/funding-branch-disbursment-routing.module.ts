import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

import { FundingBranchDisbursmentComponent } from './funding-branch-disbursment.component';

const routes: Routes = [
  {
    path: '',
    component: FundingBranchDisbursmentComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.FUNDING_DISBURSEMENT_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundingBranchDisbursmentRoutingModule {}
