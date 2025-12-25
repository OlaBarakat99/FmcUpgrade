import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClearanceBranchPrintingRoutingModule } from './clearance-branch-printing.routing';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { TreeTableModule } from 'primeng/treetable';
import { ClearanceBranchPrintingComponent } from './clearance-branch-printing.component';

@NgModule({
  declarations: [ClearanceBranchPrintingComponent],
  imports: [
    TreeTableModule,
    CommonModule,
    SharedFusionModule,
    UiComponentsModule,
    ClearanceBranchPrintingRoutingModule,
  ],
})
export class ClearanceBranchPrintingModule {}
