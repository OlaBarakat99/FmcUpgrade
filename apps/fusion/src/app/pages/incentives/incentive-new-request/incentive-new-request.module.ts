import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IncentiveNewRequestRoutingModule } from './incentive-new-request-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { IncentiveNewRequestComponent } from './incentive-new-request.component';
import { NewRequestsComponent } from './components/new-requests/new-requests.component';
import { ReviewRequestsComponent } from './components/review-requests/review-requests.component';
import { TransportationComponent } from './components/transportation/transportation.component';

@NgModule({
  declarations: [
    IncentiveNewRequestComponent,
    NewRequestsComponent,
    ReviewRequestsComponent,
    TransportationComponent,
  ],
  imports: [
    CommonModule,
    IncentiveNewRequestRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class IncentiveNewRequestModule {}
