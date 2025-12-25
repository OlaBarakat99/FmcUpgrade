import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'hq-trans-to-br',
    loadChildren: () =>
      import('./hq-create-trans-to-br/hq-trans-to-br.module').then(
        (m) => m.HqCreateTransToBrModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.HQ_FINANCE_TRANS_TO_BRS_CREATE_ITEM,
      permissions: {
        only: [FusionAppScreens.HQ_FINANCE_TRANS_TO_BRS_CREATE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'br-trans-create',
    loadChildren: () =>
      import('./branch-create-trans/branch-create-trans.module').then(
        (m) => m.BranchCreateTransModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_FINANCE_TRANS_BETWEEN_CURR_CREATE_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_FINANCE_TRANS_BETWEEN_CURR_CREATE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'br-trans-cash',
    loadChildren: () =>
      import('./branch-cash-trans/branch-cash-trans.module').then(
        (m) => m.BranchExchangeSafeModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_FINANCE_TRANS_BETWEEN_CURR_REVICE_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_FINANCE_TRANS_BETWEEN_CURR_REVICE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'br-trans-cancel',
    loadChildren: () =>
      import('./branch-cancel-trans/branch-cancel-trans.module').then(
        (m) => m.BranchCancelTransModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_FINANCE_TRANS_BETWEEN_CURR_CANCEL_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_FINANCE_TRANS_BETWEEN_CURR_CANCEL_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchBetweenTransfearsRoutingModule {}
