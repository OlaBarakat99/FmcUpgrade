import { inject, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { FusionAppScreens, FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { AddEditExpensesComponent } from './add-edit-expenses/add-edit-expenses.component';
import { ExpensesComponent } from './expenses.component';

const routes: Routes = [
  { path: '', component: ExpensesComponent },
  {
    path: 'add',
    component: AddEditExpensesComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_EXPENSES_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditExpensesComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_EXPENSES_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditExpensesComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SETTING_EXPENSES_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExpensesRoutingModule {}
