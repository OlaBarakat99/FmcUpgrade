import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundPersonalRoutingModule } from './fund-personal-routing.module';
import { FundPersonalComponent } from './fund-personal.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { ViewPdfFilesModule } from '@microSharedLib/shared/UI-Components/view-pdf-files/view-pdf-files.module';
import { FundPersonalDataComponent } from './components/fund-personal-data/fund-personal-data.component';
import { FundPersonalDocumentsComponent } from './components/fund-personal-documents/fund-personal-documents.component';
import { FundPersonalWarrantiesComponent } from './components/fund-personal-warranties/fund-personal-warranties.component';
import { FundPersonalFieldVisitComponent } from './components/fund-personal-field-visit/fund-personal-field-visit.component';
import { FundPersonalRefuseReasonsComponent } from './components/fund-personal-refuse-reasons/fund-personal-refuse-reasons.component';
import { FundPersonalFollowUpComponent } from './components/fund-personal-follow-up/fund-personal-follow-up.component';
import { FundPersonalFinalApprovalComponent } from './components/fund-personal-final-approval/fund-personal-final-approval.component';
import { CheckTabRolePipe } from '../pipes/check-tab-role.pipe';
import { CheckButtonRolePipe } from '../pipes/check-button-role.pipe';
import { FundPersonalSegmentationComponent } from './components/fund-personal-segmentation/fund-personal-segmentation.component';
import { FundPersonalGuarVisitComponent } from './components/fund-personal-guar-visit/fund-personal-guar-visit.component';

@NgModule({
  declarations: [
    FundPersonalComponent,
    FundPersonalDataComponent,
    FundPersonalGuarVisitComponent,
    FundPersonalDocumentsComponent,
    FundPersonalWarrantiesComponent,
    FundPersonalFieldVisitComponent,
    FundPersonalRefuseReasonsComponent,
    FundPersonalFollowUpComponent,
    FundPersonalFinalApprovalComponent,
    FundPersonalSegmentationComponent,
  ],
  imports: [
    CommonModule,
    FundPersonalRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
    CheckTabRolePipe,
    CheckButtonRolePipe,
    ViewPdfFilesModule,
  ],
  exports: [
    FundPersonalComponent,
    FundPersonalDataComponent,
    FundPersonalGuarVisitComponent,
    FundPersonalDocumentsComponent,
    FundPersonalWarrantiesComponent,
    FundPersonalFieldVisitComponent,
    FundPersonalRefuseReasonsComponent,
    FundPersonalFollowUpComponent,
    FundPersonalFinalApprovalComponent,
  ],
})
export class FundPersonalModule {}
