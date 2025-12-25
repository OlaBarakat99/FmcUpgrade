import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RiskUsersRoutingModule } from './risk-users-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { RiskUsersComponent } from './risk-users.component';

@NgModule({
  declarations: [RiskUsersComponent],
  imports: [CommonModule, RiskUsersRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class RiskUsersModule {}
