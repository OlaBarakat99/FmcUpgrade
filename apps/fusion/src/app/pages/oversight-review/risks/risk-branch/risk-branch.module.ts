import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RiskBranchRoutingModule } from './risk-branch-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { RiskBranchComponent } from './risk-branch.component';

@NgModule({
  declarations: [RiskBranchComponent],
  imports: [
    CommonModule,
    RiskBranchRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class RiskBranchModule {}
