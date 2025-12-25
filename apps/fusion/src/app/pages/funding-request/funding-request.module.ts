import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundingRequestRoutingModule } from './funding-request-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { FundingRequestComponent } from './funding-request.component';
import { DialogCommentsComponent } from './shared-dialog-comments/dialog-comments.component';
import { DelegateComponent } from './shared-dialog-comments/delegate.component/delegate.component';
import { FundPersonalResolver } from './fund-personal/fund-personal.resolver';

@NgModule({
  declarations: [FundingRequestComponent, DialogCommentsComponent, DelegateComponent],
  imports: [
    CommonModule,
    FundingRequestRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [FundingRequestComponent, DialogCommentsComponent],
  providers: [
    FundPersonalResolver
  ]
})
export class FundingRequestModule {}
