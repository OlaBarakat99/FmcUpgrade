import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundGroupRoutingModule } from './fund-group-routing.module';
import { FundGroupComponent } from './fund-group.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { FundGroupDataComponent } from './components/fund-group-data/fund-group-data.component';
import { FundGroupDocumentsComponent } from './components/fund-group-documents/fund-group-documents.component';
import { FundGroupRefuseReasonComponent } from './components/fund-group-refuse-reason/fund-group-refuse-reason.component';
import { FundGroupFollowUpComponent } from './components/fund-group-follow-up/fund-group-follow-up.component';
import { FundGroupFinalApprovalComponent } from './components/fund-group-final-approval/fund-group-final-approval.component';
import { CheckTabRolePipe } from '../pipes/check-tab-role.pipe';
import { CheckButtonRolePipe } from '../pipes/check-button-role.pipe';
import { ViewPdfFilesModule } from '@microSharedLib/shared/UI-Components/view-pdf-files/view-pdf-files.module';
import { FundGroupSegmentationComponent } from './components/fund-group-segmentation/fund-group-segmentation.component';

@NgModule({
  declarations: [
    FundGroupComponent,
    FundGroupDataComponent,
    FundGroupDocumentsComponent,
    FundGroupRefuseReasonComponent,
    FundGroupFollowUpComponent,
    FundGroupFinalApprovalComponent,
    FundGroupSegmentationComponent,
  ],
  imports: [
    CommonModule,
    FundGroupRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
    CheckTabRolePipe,
    CheckButtonRolePipe,
    ViewPdfFilesModule,
  ],
  exports: [
    FundGroupComponent,
    FundGroupDataComponent,
    FundGroupDocumentsComponent,
    FundGroupRefuseReasonComponent,
    FundGroupFollowUpComponent,
    FundGroupFinalApprovalComponent,
    FundGroupSegmentationComponent,
  ],
})
export class FundGroupModule {}
