import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FundingBranchDisbursmentRoutingModule } from './funding-branch-disbursment-routing.module';

import { FundingBranchDisbursmentComponent } from './funding-branch-disbursment.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { TreeTableModule } from 'primeng/treetable';

@NgModule({
  declarations: [FundingBranchDisbursmentComponent],
  imports: [
    CommonModule,
    FundingBranchDisbursmentRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
    TreeTableModule,
  ],
})
export class FundingBranchDisbursmentModule {}
