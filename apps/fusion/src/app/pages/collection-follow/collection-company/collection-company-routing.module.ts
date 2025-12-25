import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CollectionCompanyComponent } from './collection-company.component';
import { AddEditCollectionCompanyComponent } from './add-edit-collection-company/add-edit-collection-company.component';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';

const routes: Routes = [
  { path: '', component: CollectionCompanyComponent },
  {
    path: 'add',
    component: AddEditCollectionCompanyComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.COLLECTION_COMPANY_ITEM,
          FusionScreenRoles.ADD
        ),
    ],
  },
  {
    path: 'edit/:id',
    component: AddEditCollectionCompanyComponent,
    canActivate: [
      async () => async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.COLLECTION_COMPANY_ITEM,
          FusionScreenRoles.EDIT
        ),
    ],
  },
  {
    path: 'view/:id/:mode',
    component: AddEditCollectionCompanyComponent,
    canActivate: [
      async () =>
        inject(FusionPermissionService).checkPerm(
          FusionAppScreens.COLLECTION_COMPANY_ITEM,
          FusionScreenRoles.VIEW
        ),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CollectionCompanyRoutingModule {}
