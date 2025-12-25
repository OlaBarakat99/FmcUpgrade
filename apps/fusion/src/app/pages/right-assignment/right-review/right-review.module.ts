import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RightReviewRoutingModule } from './right-review-routing.module';
import { RightReviewComponent } from './right-review.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [RightReviewComponent],
  imports: [
    CommonModule,
    RightReviewRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class RightReviewModule {}
