import { inject, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { FusionAppScreens, FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { AddEditBasicDataComponent } from './add-edit-basic-data/add-edit-basic-data.component';
import { BasicDataComponent } from './basic-data.component';

const routes: Routes = [
  { path: '', component: BasicDataComponent },
  {
    path: 'add',
    component: AddEditBasicDataComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_CONFIG_BASIC_DATA_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id/:name',
    component: AddEditBasicDataComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_CONFIG_BASIC_DATA_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:name/:mode',
    component: AddEditBasicDataComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.SYSTEM_CONFIG_BASIC_DATA_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BasicDataRoutingModule {}
