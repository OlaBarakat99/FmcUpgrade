import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'collection-funding-upload',
    loadChildren: () =>
      import('./collection-funding-upload/collection-funding-upload.module').then(
        (m) => m.CollectionFundingUploadModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.COLLECTION_FUND_UPLOAD_ITEM,
      permissions: {
        only: [FusionAppScreens.COLLECTION_FUND_UPLOAD_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'collection-user-state',
    loadChildren: () =>
      import('./collection-user-state/collection-user-state.module').then(
        (m) => m.CollectionUserStateModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.COLLECTION_USER_STATE_ITEM,
      permissions: {
        only: [FusionAppScreens.COLLECTION_USER_STATE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'collection-assign-funding',
    loadChildren: () =>
      import('./collection-assign-funding/collection-assign-funding.module').then(
        (m) => m.CollectionAssignFundingModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.COLLECTION_ASSIGN_FUND_ITEM,
      permissions: {
        only: [FusionAppScreens.COLLECTION_ASSIGN_FUND_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'collection-follow-funding',
    loadChildren: () =>
      import('./collection-follow-funding/collection-follow-funding.module').then(
        (m) => m.CollectionFollowFundingModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.COLLECTION_USER_WORKING_ITEM,
      permissions: {
        only: [FusionAppScreens.COLLECTION_USER_WORKING_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'collection-company',
    loadChildren: () =>
      import('./collection-company/collection-company.module').then(
        (m) => m.CollectionCompanyModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.COLLECTION_COMPANY_ITEM,
      permissions: {
        only: [FusionAppScreens.COLLECTION_COMPANY_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CollectionFollowRoutingModule {}
