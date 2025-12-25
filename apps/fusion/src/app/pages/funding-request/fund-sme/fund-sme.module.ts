import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundSmeRoutingModule } from './fund-sme-routing.module';
import { FundSmeComponent } from './fund-sme.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { FundSmeDataComponent } from './components/fund-sme-data/fund-sme-data.component';
import { FundSmeDocumentsComponent } from './components/fund-sme-documents/fund-sme-documents.component';
import { FundSmeWarrantiesComponent } from './components/fund-sme-warranties/fund-sme-warranties.component';
import { FundSmeFieldVisitsComponent } from './components/fund-sme-field-visits/fund-sme-field-visits.component';
import { FundSmeRefuseReasonComponent } from './components/fund-sme-refuse-reason/fund-sme-refuse-reason.component';
import { FundSmeFollowUpComponent } from './components/fund-sme-follow-up/fund-sme-follow-up.component';
import { FundSmeFinalApprovalComponent } from './components/fund-sme-final-approval/fund-sme-final-approval.component';
import { CheckTabRolePipe } from '../pipes/check-tab-role.pipe';
import { CheckButtonRolePipe } from '../pipes/check-button-role.pipe';
import { ViewPdfFilesModule } from '@microSharedLib/shared/UI-Components/view-pdf-files/view-pdf-files.module';
import { FundSmeSegmentationComponent } from './components/fund-sme-segmentation/fund-sme-segmentation.component';

@NgModule({
  declarations: [
    FundSmeComponent,
    FundSmeDataComponent,
    FundSmeDocumentsComponent,
    FundSmeWarrantiesComponent,
    FundSmeFieldVisitsComponent,
    FundSmeRefuseReasonComponent,
    FundSmeFollowUpComponent,
    FundSmeFinalApprovalComponent,
    FundSmeSegmentationComponent,
  ],
  imports: [
    CommonModule,
    FundSmeRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
    CheckTabRolePipe,
    CheckButtonRolePipe,
    ViewPdfFilesModule,
  ],
  exports: [
    FundSmeComponent,
    FundSmeDataComponent,
    FundSmeDocumentsComponent,
    FundSmeWarrantiesComponent,
    FundSmeFieldVisitsComponent,
    FundSmeRefuseReasonComponent,
    FundSmeFollowUpComponent,
    FundSmeFinalApprovalComponent,
    FundSmeSegmentationComponent,
  ],
})
export class FundSmeModule {}
