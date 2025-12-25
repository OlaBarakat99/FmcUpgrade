import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClearanceMainBranchPrintingRoutingModule } from './clearance-main-branch-printing-item.routing';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { TreeTableModule } from 'primeng/treetable';
import { ClearanceMainBranchPrintingComponent } from './clearance-main-branch-printing-item.component';

@NgModule({
  declarations: [ClearanceMainBranchPrintingComponent],
  imports: [
    ClearanceMainBranchPrintingRoutingModule,
    CommonModule,
    UiComponentsModule,
    SharedFusionModule,
    TreeTableModule,
  ],
})
export class ClearanceMainBranchPrintingModule {}
