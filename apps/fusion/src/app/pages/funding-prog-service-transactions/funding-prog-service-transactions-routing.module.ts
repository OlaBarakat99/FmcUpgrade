import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'cancel-close-fund',
    loadChildren: () =>
      import('./cancel-close-fund/cancel-close-fund.module').then(
        (m) => m.CancelCloseFundModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.CANCEL_CLOSE_FUND_ITEM,
      permissions: {
        only: [FusionAppScreens.CANCEL_CLOSE_FUND_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundingProgServiceRoutingModule {}
