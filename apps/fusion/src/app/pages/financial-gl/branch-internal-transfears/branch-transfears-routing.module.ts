import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'br-trans-open',
    loadChildren: () =>
      import('./branch-open-safe/branch-open-safe.module').then(
        (m) => m.BranchOpenSafeModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_FINANCE_BRANCH_INTRANS_OPEN_SAFE_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_FINANCE_BRANCH_INTRANS_OPEN_SAFE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'br-trans-close',
    loadChildren: () =>
      import('./branch-close-safe/branch-close-safe.module').then(
        (m) => m.BranchCloseSafeModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_FINANCE_BRANCH_INTRANS_CLOSE_SAFE_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_FINANCE_BRANCH_INTRANS_CLOSE_SAFE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'br-trans-exchange',
    loadChildren: () =>
      import('./branch-exchange-safe/branch-exchange-safe.module').then(
        (m) => m.BranchExchangeSafeModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_FINANCE_BRANCH_INTRANS_RECIVE_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_FINANCE_BRANCH_INTRANS_RECIVE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchTransfearsRoutingModule {}
