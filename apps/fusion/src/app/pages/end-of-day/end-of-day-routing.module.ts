import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'calendar',
    loadChildren: () =>
      import('./calendar/calendar.module').then((m) => m.CalendarModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.LO_SERVICE_TRANSFER_ITEM,
      permissions: {
        only: [FusionAppScreens.LO_SERVICE_TRANSFER_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'all-branch-close',
    loadChildren: () =>
      import('./ALL_BRANCH_EOD_CLOSE_ITEM/all-branch-eod-close-item.module').then(
        (m) => m.AllBranchEodCloseModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.LO_SERVICE_TRANSFER_ITEM,
      permissions: {
        only: [FusionAppScreens.LO_SERVICE_TRANSFER_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'run-procedure',
    loadChildren: () =>
      import('./EOD_PROCESS_ITEM/eod-process-item.module').then(
        (m) => m.EodProcessItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.LO_SERVICE_TRANSFER_ITEM,
      permissions: {
        only: [FusionAppScreens.LO_SERVICE_TRANSFER_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'tellers-cash-count',
    loadChildren: () =>
      import('./TELLERS_CASH_COUNT_ITEM/tellers-cash-count-item.module').then(
        (m) => m.TellersCashCountItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.TELLERS_CASH_COUNT_ITEM,
      permissions: {
        only: [FusionAppScreens.TELLERS_CASH_COUNT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EndOfDayRoutingModule {}
