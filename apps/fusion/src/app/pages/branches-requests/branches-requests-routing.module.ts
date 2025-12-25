import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';
import { TransactionOnFundingRequestComponent } from './components/transaction-on-funding-request/transaction-on-funding-request.component';

const routes: Routes = [
  {
    path: 'Rm-Makers',
    loadChildren: () =>
      import('./make-branch-rm/make-branch-rm.module').then((m) => m.MakeBranchRmModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.MAKE_BRANCH_RM_ITEM,
      permissions: {
        only: [FusionAppScreens.MAKE_BRANCH_RM_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'Rm-Checkers',
    loadChildren: () =>
      import('./check-branch-rm/check-branch-rm.module').then(
        (m) => m.CheckBranchRmModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.CHECK_BRANCH_RM_ITEM,
      permissions: {
        only: [FusionAppScreens.CHECK_BRANCH_RM_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'rm-rev-create',
    loadChildren: () =>
      import('./create-rev-rm/create-rev-rm.module').then(
        (m) => m.CreateRevRmModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.RM_CREATE_CANCEL_REV_EXP_ITEM,
      permissions: {
        only: [FusionAppScreens.RM_CREATE_CANCEL_REV_EXP_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'rm-rev-review',
    loadChildren: () =>
      import('./rm-rev-review/rm-rev-review.module').then(
        (m) => m.RmRevReviewModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.RM_REVIEW_CANCEL_REV_EXP_ITEM,
      permissions: {
        only: [FusionAppScreens.RM_REVIEW_CANCEL_REV_EXP_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchRmRoutingModule {}
