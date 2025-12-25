import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReconcileSettlementComponent } from './reconcile-settlement.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [
  {
    path: '',
    component: ReconcileSettlementComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.RECONCILE_SETTLEMENT_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReconcileSettlementRoutingModule {}
