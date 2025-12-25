import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundFreezedTrackRoutingModule } from './fund-freezed-tracking-routing.module';
import { FundFreezedTrackComponent } from './fund-freezed-tracking.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { FundTrackMoveStepComponent } from './components/fund-track-move-step/fund-track-move-step.component';
import { FundTrackQueryDataComponent } from './components/fund-track-query-data/fund-track-query-data/fund-track-query-data.component';
import { UpdateReviewerComponent } from './components/update-reviewer/update-reviewer.component';

@NgModule({
  declarations: [
    FundFreezedTrackComponent,
    FundTrackMoveStepComponent,
    UpdateReviewerComponent,
    FundTrackQueryDataComponent,
  ],
  imports: [
    CommonModule,
    FundFreezedTrackRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class FundFreezedTrackModule {}
