import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CheckBranchRmRoutingModule } from './check-branch-rm-routing.module';
import { CheckBranchRmComponent } from './check-branch-rm.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [CheckBranchRmComponent],
  imports: [
    CommonModule,
    CheckBranchRmRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class CheckBranchRmModule {}
