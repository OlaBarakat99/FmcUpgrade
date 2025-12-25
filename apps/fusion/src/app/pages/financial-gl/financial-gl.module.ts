import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FinancialGlRoutingModule } from './financial-gl-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FinancialGlRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [],
})
export class FinancialGlModule {}
