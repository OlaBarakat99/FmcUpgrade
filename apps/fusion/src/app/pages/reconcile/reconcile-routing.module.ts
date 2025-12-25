import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'reconcile-upload',
    loadChildren: () =>
      import('./reconcile-upload/reconcile-upload.module').then(
        (m) => m.ReconcileUploadModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.RECONCILE_UPLOAD_FILE_ITEM,
      permissions: {
        only: [FusionAppScreens.RECONCILE_UPLOAD_FILE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'reconcile-settlement',
    loadChildren: () =>
      import('./reconcile-settlement/reconcile-settlement.module').then(
        (m) => m.ReconcileSettlementModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.RECONCILE_SETTLEMENT_ITEM,
      permissions: {
        only: [FusionAppScreens.RECONCILE_SETTLEMENT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReconcileRoutingModule {}
