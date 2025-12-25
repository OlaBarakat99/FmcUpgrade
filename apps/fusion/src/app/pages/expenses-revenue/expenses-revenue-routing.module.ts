import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'setup-expenses-item',
    loadChildren: () =>
      import('./setup-expenses-item/setup-expenses-item.module').then(
        (m) => m.SetupExpensesItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETUP_EXPENSES_ITEM,
      permissions: {
        only: [FusionAppScreens.SETUP_EXPENSES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'setup-revenue-item',
    loadChildren: () =>
      import('./setup-revenue-item/setup-revenue-item.module').then(
        (m) => m.SetupRevenueItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETUP_EXPENSES_ITEM,
      permissions: {
        only: [FusionAppScreens.SETUP_EXPENSES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'add-expenses-item',
    loadChildren: () =>
      import('./add-expenses-item/add-expenses-item.module').then(
        (m) => m.AddExpensesItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.EXPENSES_ADD_ITEM,
      permissions: {
        only: [FusionAppScreens.EXPENSES_ADD_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'cancel-expenses-item',
    loadChildren: () =>
      import('./cancel-expenses-item/cancel-expenses-item.module').then(
        (m) => m.CancelExpensesItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.EXPENSES_CANCEL_ITEM,
      permissions: {
        only: [FusionAppScreens.EXPENSES_CANCEL_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'expenses-approve-item',
    loadChildren: () =>
      import('./expenses-approve-item/expenses-approve-item.module').then(
        (m) => m.ExpensesApproveItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.EXPENSES_APPROVE_ITEM,
      permissions: {
        only: [FusionAppScreens.EXPENSES_APPROVE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'expenses-execute-item',
    loadChildren: () =>
      import('./expenses-execute-item/expenses-execute-item.module').then(
        (m) => m.ExpensesExecuteItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.EXPENSES_EXECUTE_ITEM,
      permissions: {
        only: [FusionAppScreens.EXPENSES_EXECUTE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'add-revenue-item',
    loadChildren: () =>
      import('./add-revenue-item/add-revenue-item.module').then(
        (m) => m.AddRevenueItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.REVENUE_ADD_ITEM,
      permissions: {
        only: [FusionAppScreens.REVENUE_ADD_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'cancel-revenue-item',
    loadChildren: () =>
      import('./cancel-revenue-item/cancel-revenue-item.module').then(
        (m) => m.CancelRevenueItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.REVENUE_CANCEL_ITEM,
      permissions: {
        only: [FusionAppScreens.REVENUE_CANCEL_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExpensesRevenueRoutingModule {}
