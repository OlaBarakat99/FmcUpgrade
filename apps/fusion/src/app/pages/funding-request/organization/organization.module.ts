import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OrganizationRoutingModule } from './organization-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { OrganizationComponent } from './organization.component';
import { AddEditOrganizationComponent } from './add-edit-organization/add-edit-organization.component';

@NgModule({
  declarations: [OrganizationComponent, AddEditOrganizationComponent],
  imports: [
    CommonModule,
    OrganizationRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
  exports: [OrganizationComponent],
})
export class OrganizationModule {}
