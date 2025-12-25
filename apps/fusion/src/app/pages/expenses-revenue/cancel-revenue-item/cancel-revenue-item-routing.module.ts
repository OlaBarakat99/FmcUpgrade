import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CancelRevenueItemComponent } from './cancel-revenue-item.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [{ path: '', component: CancelRevenueItemComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CancelRevenueItemRoutingModule {}
