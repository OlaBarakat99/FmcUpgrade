import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'incentive-new-request',
    loadChildren: () =>
      import('./incentive-new-request/incentive-new-request.module').then(
        (m) => m.IncentiveNewRequestModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.INCENTIVES_NEW_REQUEST_ITEM,
      permissions: {
        only: [FusionAppScreens.INCENTIVES_NEW_REQUEST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'incentive-issue-request',
    loadChildren: () =>
      import('./Incentive-issue-request/incentive-issue-request.module').then(
        (m) => m.IncentiveIssueRequestModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.INCENTIVES_NEW_ISSUE_ITEM,
      permissions: {
        only: [FusionAppScreens.INCENTIVES_NEW_ISSUE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'incentive-extra',
    loadChildren: () =>
      import('./incentive-extra/incentive-extra.module').then(
        (m) => m.IncentiveExtraModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.INCENTIVES_OTHERS_ITEM,
      permissions: {
        only: [FusionAppScreens.INCENTIVES_OTHERS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class IncentivesRoutingModule { }
