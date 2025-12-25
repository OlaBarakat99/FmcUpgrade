import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RisksSettingRoutingModule } from './risks-setting-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { RiskLayersComponent } from './risk-layers/risk-layers.component';
import { RiskBranchLoComponent } from './risk-branch-lo/risk-branch-lo.component';
import { RiskPortfolioComponent } from './risk-portfolio/risk-portfolio.component';
import { RiskBranchLimitComponent } from './risk-branch-limit/risk-branch-limit.component';
import { RiskEconomicLimitComponent } from './risk-economic-limit/risk-economic-limit.component';

@NgModule({
  declarations: [
    RiskLayersComponent,
    RiskBranchLoComponent,
    RiskPortfolioComponent,
    RiskBranchLimitComponent,
    RiskEconomicLimitComponent,
  ],
  imports: [
    CommonModule,
    RisksSettingRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class RisksSettingModule {}
