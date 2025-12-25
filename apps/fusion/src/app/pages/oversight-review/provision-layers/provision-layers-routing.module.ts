import { inject, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditProvisionLayersComponent } from './add-edit-provision-layers/add-edit-provision-layers.component';
import { ProvisionLayersComponent } from './provision-layers.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [
  {
    path: '',
    component: ProvisionLayersComponent,
  },
  {
    path: 'edit/:prodType/:loanType',
    component: AddEditProvisionLayersComponent,
    // canActivate: [
    //   async () =>
    //     inject(FusionPermissionService).checkPerm(
    //       FusionAppScreens.FUNDING_PROVISION_SETTING_ITEM,
    //       FusionScreenRoles.EDIT
    //     ),
    // ],
  },
  {
    path: 'view/:prodType/:loanType/:mode',
    component: AddEditProvisionLayersComponent,
    // canActivate: [
    //   async () =>
    //     inject(FusionPermissionService).checkPerm(
    //       FusionAppScreens.FUNDING_PROVISION_SETTING_ITEM,
    //       FusionScreenRoles.VIEW
    //     ),
    // ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProvisionLayersRoutingModule {}
