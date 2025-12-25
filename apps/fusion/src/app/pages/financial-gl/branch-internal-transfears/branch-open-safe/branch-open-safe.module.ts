import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchOpenSafeRoutingModule } from './branch-open-safe-routing.module';
import { BranchOpenSafeComponent } from './branch-open-safe.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [BranchOpenSafeComponent],
  imports: [
    CommonModule,
    BranchOpenSafeRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [BranchOpenSafeComponent],
})
export class BranchOpenSafeModule {}
