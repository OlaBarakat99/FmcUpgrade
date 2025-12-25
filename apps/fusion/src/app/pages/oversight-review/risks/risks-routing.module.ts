import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'risks-setting',
    loadChildren: () =>
      import('./risks-setting/risks-setting.module').then((m) => m.RisksSettingModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_RISK_SETTING_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_RISK_SETTING_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'risk-branch',
    loadChildren: () =>
      import('./risk-branch/risk-branch.module').then((m) => m.RiskBranchModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_RISK_BRANCH_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_RISK_BRANCH_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'risk-users',
    loadChildren: () =>
      import('./risk-users/risk-users.module').then((m) => m.RiskUsersModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_RISK_USERS_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_RISK_USERS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RisksRoutingModule {}
