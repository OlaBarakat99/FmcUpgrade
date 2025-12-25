import { inject, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SetupRevenueItemComponent } from './setup-revenue-item.component';
import { AddEditSetupRevenuItemComponent } from './add-edit-setup-revenu-item/add-edit-setup-revenu-item.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { FusionAppScreens, FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [
  { path: '', component: SetupRevenueItemComponent },
  {
    path: 'add',
    component: AddEditSetupRevenuItemComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETUP_REVENUE_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:code',
    component: AddEditSetupRevenuItemComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETUP_REVENUE_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SetupRevenueItemRoutingModule { }
