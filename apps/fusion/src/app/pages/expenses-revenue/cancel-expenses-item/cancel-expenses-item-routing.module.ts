import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CancelExpensesItemComponent } from './cancel-expenses-item.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [{ path: '', component: CancelExpensesItemComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CancelExpensesItemRoutingModule {}
