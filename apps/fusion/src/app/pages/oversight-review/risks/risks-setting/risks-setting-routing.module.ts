import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  FusionAppScreens,
  FusionScreenRoles,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionPermissionService } from '@fusionServices/fusion-permission.service';
import { RiskLayersComponent } from './risk-layers/risk-layers.component';
import { RisksSettingComponent } from './risks-setting.component';
import { RiskBranchLoComponent } from './risk-branch-lo/risk-branch-lo.component';
import { RiskPortfolioComponent } from './risk-portfolio/risk-portfolio.component';
import { RiskBranchLimitComponent } from './risk-branch-limit/risk-branch-limit.component';
import { RiskEconomicLimitComponent } from './risk-economic-limit/risk-economic-limit.component';

const routes: Routes = [
  { path: '', component: RisksSettingComponent },
  {
    path: 'risk-layer/:prodType/:loanType',
    component: RiskLayersComponent,
  },
  {
    path: 'risk-branch-lo/:prodType/:loanType',
    component: RiskBranchLoComponent,
  },
  {
    path: 'risk-portfolio/:prodType/:loanType',
    component: RiskPortfolioComponent,
  },
  {
    path: 'risk-branch-limit/:prodType/:loanType',
    component: RiskBranchLimitComponent,
  },
  {
    path: 'risk-economic-limit/:prodType/:loanType',
    component: RiskEconomicLimitComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RisksSettingRoutingModule {}
