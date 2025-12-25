import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'black-list-add-customer',
    loadChildren: () =>
      import('./black-list-add-customer/black-list-add-customer.module').then(
        (m) => m.BlackListAddCustomerModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.BLACK_LIST_ADD_CUSTOMER_ITEM,
      permissions: {
        only: [FusionAppScreens.BLACK_LIST_ADD_CUSTOMER_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'black-list-setup',
    loadChildren: () =>
      import('./black-list-setup/black-list-setup.module').then(
        (m) => m.BlackListSetupModule
      ),
    canLoad: [NgxPermissionsGuard],

    data: {
      screenName: FusionAppScreens.BLACK_LIST_SETUP_ITEM,
      permissions: {
        only: [FusionAppScreens.BLACK_LIST_SETUP_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'black-list-cancel-customer',
    loadChildren: () =>
      import('./black-list-cancel-customer/black-list-cancel-customer.module').then(
        (m) => m.BlackListCancelCustomerModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.BLACK_LIST_REMOVE_CUSTOMER_ITEM,
      permissions: {
        only: [FusionAppScreens.BLACK_LIST_REMOVE_CUSTOMER_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'black-list-query',
    loadChildren: () =>
      import('./black-list-query/black-list-query.module').then(
        (m) => m.BlackListQueryModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.BLACK_LIST_QUERY_CUTOMERS_ITEM,
      permissions: {
        only: [FusionAppScreens.BLACK_LIST_QUERY_CUTOMERS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BlackListRoutingModule {}
