import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'approve-process',
    loadChildren: () =>
      import('./approve-process/approve-process.module').then(
        (m) => m.ApproveProcessModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.OFFLOADING_SETUP_ITEM,
      permissions: {
        only: [FusionAppScreens.OFFLOADING_SETUP_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'prepare-data',
    loadChildren: () =>
      import('./prepare-rights/prepare-rights.module').then((m) => m.PrepareRightsModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.OFFLOADING_DATA_ITEM,
      permissions: {
        only: [FusionAppScreens.OFFLOADING_DATA_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'review-data',
    loadChildren: () =>
      import('./right-review/right-review.module').then((m) => m.RightReviewModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.OFFLOADING_REVIEW_ITEM,
      permissions: {
        only: [FusionAppScreens.OFFLOADING_REVIEW_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'execute',
    loadChildren: () =>
      import('./right-execution/right-execution.module').then(
        (m) => m.RightExecutionModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.OFFLOADING_EXECUTE_ITEM,
      permissions: {
        only: [FusionAppScreens.OFFLOADING_EXECUTE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RightAssignmentRoutingModule {}
