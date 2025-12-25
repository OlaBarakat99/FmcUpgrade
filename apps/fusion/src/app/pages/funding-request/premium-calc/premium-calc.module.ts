import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PremiumCalcRoutingModule } from './premium-calc-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { PremiumCalcComponent } from './premium-calc.component';
import { InterestsTableComponent } from './interests-table/interests-table.component';

@NgModule({
  declarations: [PremiumCalcComponent, InterestsTableComponent],
  imports: [
    CommonModule,
    PremiumCalcRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class PremiumCalcModule {}
