import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReconcileUploadComponent } from './reconcile-upload.component';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

const routes: Routes = [
  {
    path: '',
    component: ReconcileUploadComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.RECONCILE_UPLOAD_FILE_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReconcileUploadRoutingModule {}
