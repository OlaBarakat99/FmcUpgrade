import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { ReportsComponent } from './reports.component';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: '',
    component: ReportsComponent,
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.REPORTING_REPORTS_ITEM,
      permissions: {
        only: [FusionAppScreens.REPORTING_REPORTS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportsRoutingModule {}
