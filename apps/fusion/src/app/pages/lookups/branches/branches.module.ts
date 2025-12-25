import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchesRoutingModule } from './branches-routing.module';
import { BranchesComponent } from './branches.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddEditBranchComponent } from './add-edit-branch/add-edit-branch.component';
import { BranchRolesComponent } from './branch-roles/branch-roles.component';

@NgModule({
  declarations: [BranchesComponent, AddEditBranchComponent, BranchRolesComponent],
  imports: [CommonModule, BranchesRoutingModule, SharedFusionModule, UiComponentsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BranchesModule {}
