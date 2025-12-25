import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundingDisbursementComponent } from './funding-disbursement.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { FusionAppScreens, FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [
  {
    path: '',
    component: FundingDisbursementComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.FUNDING_REQUESTS_FUNDING_DISBURSEMENT_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundingDisbursementRoutingModule {}
