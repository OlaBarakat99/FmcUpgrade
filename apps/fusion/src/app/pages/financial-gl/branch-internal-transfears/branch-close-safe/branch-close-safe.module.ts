import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchCloseSafeRoutingModule } from './branch-close-safe-routing.module';
import { BranchCloseSafeComponent } from './branch-close-safe.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [BranchCloseSafeComponent, ],
  imports: [
    CommonModule,
    BranchCloseSafeRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [BranchCloseSafeComponent],
})
export class BranchCloseSafeModule {}
