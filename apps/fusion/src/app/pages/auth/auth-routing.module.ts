import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppLayoutComponent } from '@fusionLayout/app.layout.component';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';
@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: 'error',
        loadChildren: () => import('./error/error.module').then((m) => m.ErrorModule),
      },
      {
        path: 'access',
        loadChildren: () => import('./access/access.module').then((m) => m.AccessModule),
      },
      {
        path: 'login',
        loadChildren: () => import('./login/login.module').then((m) => m.LoginModule),
      },
      {
        path: 'roles',
        loadChildren: () => import('./roles/roles.module').then((m) => m.RolesModule),
      },
      {
        path: 'update-password',
        component: AppLayoutComponent,
        loadChildren: () =>
          import('./update-pw/update-pw.module').then((m) => m.UpdatePwModule),
        canLoad: [NgxPermissionsGuard],
        data: {
          screenName: FusionAppScreens.ADMIN_SETTING_UPDATE_PASSWORD_ITEM,
          permissions: {
            only: [FusionAppScreens.ADMIN_SETTING_UPDATE_PASSWORD_ITEM],
            redirectTo: '/dashboard',
          },
        },
      },
      {
        path: 'update-user-data',
        component: AppLayoutComponent,
        loadChildren: () =>
          import('./update-user-data/update-user-data.module').then(
            (m) => m.UpdateUserDataModule
          ),
        canLoad: [NgxPermissionsGuard],
        data: {
          screenName: FusionAppScreens.ADMIN_SETTING_UPDATE_USER_ITEM,
          permissions: {
            only: [FusionAppScreens.ADMIN_SETTING_UPDATE_USER_ITEM],
            redirectTo: '/dashboard',
          },
        },
      },
      {
        path: 'user-profile',
        component: AppLayoutComponent,
        loadChildren: () =>
          import('./user-profile/user-profile.module').then((m) => m.UserProfileModule),
        // canLoad: [NgxPermissionsGuard],
        data: {
          screenName: FusionAppScreens.ADMIN_SETTING_USER_PROFILE_ITEM,
          permissions: {
            only: [FusionAppScreens.ADMIN_SETTING_USER_PROFILE_ITEM],
            redirectTo: '/dashboard',
          },
        },
      },
    ]),
  ],
  exports: [RouterModule],
})
export class AuthRoutingModule {}
