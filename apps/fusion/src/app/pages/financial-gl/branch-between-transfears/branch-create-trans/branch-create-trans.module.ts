import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchCreateTransRoutingModule } from './branch-create-trans-routing.module';
import { BranchCreateTransComponent } from './branch-create-trans.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [BranchCreateTransComponent, ],
  imports: [
    CommonModule,
    BranchCreateTransRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [BranchCreateTransComponent],
})
export class BranchCreateTransModule {}
