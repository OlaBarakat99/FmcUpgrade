import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchCreateTransRoutingModule } from './hq-trans-to-br-routing.module';
import { HqCreateTransToBrComponent } from './hq-trans-to-br.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [HqCreateTransToBrComponent],
  imports: [
    CommonModule,
    BranchCreateTransRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [HqCreateTransToBrComponent],
})
export class HqCreateTransToBrModule {}
