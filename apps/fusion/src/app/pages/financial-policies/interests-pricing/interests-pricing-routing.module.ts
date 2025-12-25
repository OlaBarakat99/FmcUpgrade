import { inject, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { FusionAppScreens, FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { AddEditInterestsPricingComponent } from './add-edit-interests-pricing/add-edit-interests-pricing.component';
import { InterestsPricingComponent } from './interests-pricing.component';

const routes: Routes = [
  { path: '', component: InterestsPricingComponent },

  {
    path: 'add',
    component: AddEditInterestsPricingComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_INTERESTS_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditInterestsPricingComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_INTERESTS_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditInterestsPricingComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_INTERESTS_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InterestsPricingRoutingModule {}
