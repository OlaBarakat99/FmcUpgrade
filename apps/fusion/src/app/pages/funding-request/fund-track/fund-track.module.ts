import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundTrackRoutingModule } from './fund-track-routing.module';
import { FundTrackComponent } from './fund-track.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { FundTrackMoveStepComponent } from './components/fund-track-move-step/fund-track-move-step.component';
import { FundTrackQueryDataComponent } from './components/fund-track-query-data/fund-track-query-data/fund-track-query-data.component';
import { UpdateReviewerComponent } from './components/update-reviewer/update-reviewer.component';

@NgModule({
  declarations: [
    FundTrackComponent,
    FundTrackMoveStepComponent,
    UpdateReviewerComponent,
    FundTrackQueryDataComponent,
  ],
  imports: [CommonModule, FundTrackRoutingModule, UiComponentsModule, SharedFusionModule],
})
export class FundTrackModule {}
