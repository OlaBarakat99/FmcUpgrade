import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EndOfDayRoutingModule } from './end-of-day-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { CloseBranchComponent } from './close-branch/close-branch.component';

@NgModule({
  declarations: [CloseBranchComponent],
  imports: [CommonModule, EndOfDayRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class EndOfDayModule {}
