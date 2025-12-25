import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EndOfDayProcessRoutingModule } from './all-branch-eod-close-item-routing.module';
import { AllBranchEodCloseComponent } from './all-branch-eod-close-item.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { NgCircleProgressModule } from 'ng-circle-progress';
@NgModule({
  declarations: [AllBranchEodCloseComponent],
  imports: [
    CommonModule,
    SharedFusionModule,
    UiComponentsModule,
    NgCircleProgressModule.forRoot(),
    EndOfDayProcessRoutingModule,
  ],
  exports: [AllBranchEodCloseComponent],
})
export class AllBranchEodCloseModule {}
