import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'prepare-write-off',
    loadChildren: () =>
      import('./prepare-write-off/prepare-write-off.module').then(
        (m) => m.PrepareWriteOffModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_WRITEOFF_DATA_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_WRITEOFF_DATA_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'review-write-off',
    loadChildren: () =>
      import('./review-write-off/review-write-off.module').then(
        (m) => m.ReviewWriteOffModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_WRITEOFF_REVIEW_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_WRITEOFF_REVIEW_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'excute-write-off',
    loadChildren: () =>
      import('./excute-write-off/excute-write-off.module').then(
        (m) => m.ExcuteWriteOffModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_WRITEOFF_EXECUTE_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_WRITEOFF_EXECUTE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class WriteOffRoutingModule {}
