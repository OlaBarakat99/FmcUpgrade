import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  FusionAppScreens,
  FusionSubmodule,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'financial-tree',
    loadChildren: () =>
      import('./financial-tree/financial-tree.module').then((m) => m.FinancialTreeModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_FINANCIAL_TREE_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_FINANCIAL_TREE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'branch-internal-transfear',
    loadChildren: () =>
      import('./branch-internal-transfears/branch-transfears.module').then(
        (m) => m.BranchTransfearsModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionSubmodule.SETTING_FINANCIAL_BRANCH_INTRANS_SUBMODULE,
      permissions: {
        only: [FusionSubmodule.SETTING_FINANCIAL_BRANCH_INTRANS_SUBMODULE],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'branch-between-transfear',
    loadChildren: () =>
      import('./branch-between-transfears/branch-between-transfears.module').then(
        (m) => m.BranchBetweenTransfearsModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionSubmodule.SETTING_FINANCIAL_BRANCH_BETWEEN_TRANS_SUBMODULE,
      permissions: {
        only: [FusionSubmodule.SETTING_FINANCIAL_BRANCH_BETWEEN_TRANS_SUBMODULE],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'banks',
    loadChildren: () => import('./banks/banks.module').then((m) => m.BanksModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_BANKS_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_BANKS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'gl-entries',
    loadChildren: () =>
      import('./gl-entries/gl-entries.module').then((m) => m.GlEntriesModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_GL_ENTRIES_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_GL_ENTRIES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'gl-delete',
    loadChildren: () =>
      import('./gl-delete/gl-delete.module').then((m) => m.GlDeleteModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_DELETE_GL_ENTRIES_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_DELETE_GL_ENTRIES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'allocate-branch-entries',
    loadChildren: () =>
      import('./allocate-branch-entries/allocate-branch-entries.module').then((m) => m.AllocateBranchEntriesModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_ALLOCATE_BRANCHES_ENTRIES_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_ALLOCATE_BRANCHES_ENTRIES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'currency',
    loadChildren: () =>
      import('./currency/currency.module').then((m) => m.CurrencyModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_CURRENCY_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_CURRENCY_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'gl-cash',
    loadChildren: () => import('./gl-cash/gl-cash.module').then((m) => m.GlCashModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FinancialGlRoutingModule {}
