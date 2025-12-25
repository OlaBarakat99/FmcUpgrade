import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchBetweenTransfearsRoutingModule } from './branch-between-transfears-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [

  ],
  imports: [
    CommonModule,
    BranchBetweenTransfearsRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [

  ],
})
export class BranchBetweenTransfearsModule {}
