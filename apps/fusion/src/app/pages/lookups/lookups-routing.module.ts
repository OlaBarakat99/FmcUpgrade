import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'regions',
    loadChildren: () => import('./regions/regions.module').then((m) => m.RegionsModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_CONFIG_REGION_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_CONFIG_REGION_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'country',
    loadChildren: () => import('./country/country.module').then((m) => m.CountryModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_CONFIG_COUNTRY_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_CONFIG_COUNTRY_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'city',
    loadChildren: () => import('./city/city.module').then((m) => m.CityModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_CONFIG_CITY_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_CONFIG_CITY_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'state',
    loadChildren: () => import('./states/states.module').then((m) => m.StatesModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_CONFIG_STATE_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_CONFIG_STATE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'village',
    loadChildren: () => import('./village/village.module').then((m) => m.VillageModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_CONFIG_VILLAGE_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_CONFIG_VILLAGE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'economic-sector',
    loadChildren: () =>
      import('./economic-sector/economic-sector.module').then(
        (m) => m.EconomicSectorModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_CONFIG_ECONOMIC_SECTOR_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_CONFIG_ECONOMIC_SECTOR_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'branches',
    loadChildren: () =>
      import('./branches/branches.module').then((m) => m.BranchesModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.ADMIN_SETTING_BRANCHES_ITEM,
      permissions: {
        only: [FusionAppScreens.ADMIN_SETTING_BRANCHES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'users',
    loadChildren: () => import('./users/users.module').then((m) => m.UsersModule),
    // canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.ADMIN_SETTING_USERS_ITEM,
      permissions: {
        only: [FusionAppScreens.ADMIN_SETTING_USERS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'basic-data',
    loadChildren: () =>
      import('./basic-data/basic-data.module').then((m) => m.BasicDataModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_CONFIG_BASIC_DATA_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_CONFIG_BASIC_DATA_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'roles',
    loadChildren: () => import('./roles/roles.module').then((m) => m.RolesModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_CONFIG_ROLES_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_CONFIG_ROLES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('./settings/settings.module').then((m) => m.SettingsModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SYSTEM_CONFIG_SETTING_MAIN_SCREEN_ITEM,
      permissions: {
        only: [FusionAppScreens.SYSTEM_CONFIG_SETTING_MAIN_SCREEN_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'substitute-employee',
    loadChildren: () =>
      import('./substitute-employee/substitute-employee.module').then(
        (m) => m.SubstituteEmployeeModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.ADMIN_SETTING_SUBSTITUTE_USER_ITEM,
      permissions: {
        only: [FusionAppScreens.ADMIN_SETTING_SUBSTITUTE_USER_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LookupsRoutingModule {}
