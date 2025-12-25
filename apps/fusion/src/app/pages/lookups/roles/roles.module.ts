import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RolesRoutingModule } from './roles-routing.module';
import { RolesComponent } from './roles.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddEditRolesComponent } from './add-edit-roles/add-edit-roles.component';

@NgModule({
  declarations: [RolesComponent, AddEditRolesComponent],
  imports: [
    CommonModule,
    RolesRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [AddEditRolesComponent],
})
export class RolesModule {}
