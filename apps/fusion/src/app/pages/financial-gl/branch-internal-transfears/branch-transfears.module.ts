import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchTransfearsRoutingModule } from './branch-transfears-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [

  ],
  imports: [
    CommonModule,
    BranchTransfearsRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [

  ],
})
export class BranchTransfearsModule {}
