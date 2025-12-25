import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchCancelTransRoutingModule } from './branch-cancel-trans-routing.module';
import { BranchCancelTransComponent } from './branch-cancel-trans.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { BranchCancelAddEditComponent } from './branch-cancel-add-edit/branch-cancel-add-edit.component';

@NgModule({
  declarations: [BranchCancelTransComponent,BranchCancelAddEditComponent],
  imports: [
    CommonModule,
    BranchCancelTransRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [BranchCancelTransComponent,BranchCancelAddEditComponent],
})
export class BranchCancelTransModule {}
