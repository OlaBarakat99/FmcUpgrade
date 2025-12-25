import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'loan-officer-service-transfer',
    loadChildren: () =>
      import('./loan-office-service-transfer/loan-office-service-transfer.module').then(
        (m) => m.LoanOfficeServiceTransferModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.LO_SERVICE_TRANSFER_ITEM,
      permissions: {
        only: [FusionAppScreens.LO_SERVICE_TRANSFER_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'branch-service-transfer',
    loadChildren: () =>
      import('./branch-service-transfer/branch-service-transfer.module').then(
        (m) => m.BranchServiceTransferModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.BR_SERVICE_TRANSFER_ITEM,
      permissions: {
        only: [FusionAppScreens.BR_SERVICE_TRANSFER_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'provision-layers',
    loadChildren: () =>
      import('./provision-layers/provision-layers.module').then(
        (m) => m.ProvisionLayersModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_PROVISION_SETTING_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PROVISION_SETTING_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OversightReviewRoutingModule {}
