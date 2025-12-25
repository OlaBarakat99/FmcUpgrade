import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MakeBranchRmRoutingModule } from './make-branch-rm-routing.module';
import { MakeBranchRmComponent } from './make-branch-rm.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [MakeBranchRmComponent],
  imports: [
    CommonModule,
    MakeBranchRmRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class MakeBranchRmModule {}
