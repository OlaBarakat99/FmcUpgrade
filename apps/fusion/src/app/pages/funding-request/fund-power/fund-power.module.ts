import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundPowerRoutingModule } from './fund-power-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { CheckTabRolePipe } from '../pipes/check-tab-role.pipe';
import { CheckButtonRolePipe } from '../pipes/check-button-role.pipe';
import { ViewPdfFilesModule } from '@microSharedLib/shared/UI-Components/view-pdf-files/view-pdf-files.module';
import { FundPowerComponent } from './fund-power.component';
import { FundPowerDataComponent } from './components/fund-power-data/fund-power-data.component';
import { FundPowerDocumentsComponent } from './components/fund-power-documents/fund-power-documents.component';
import { FundPowerWarrantiesComponent } from './components/fund-power-warranties/fund-power-warranties.component';
import { FundPowerFieldVisitComponent } from './components/fund-power-field-visit/fund-power-field-visit.component';
import { FundPowerRefuseReasonsComponent } from './components/fund-power-refuse-reasons/fund-power-refuse-reasons.component';
import { FundPowerFollowUpComponent } from './components/fund-power-follow-up/fund-power-follow-up.component';
import { FundPowerFinalApprovalComponent } from './components/fund-power-final-approval/fund-power-final-approval.component';
import { FundPowerSegmentationComponent } from './components/fund-power-segmentation/fund-power-segmentation.component';

@NgModule({
  declarations: [
    FundPowerComponent,
    FundPowerDataComponent,
    FundPowerDocumentsComponent,
    FundPowerWarrantiesComponent,
    FundPowerFieldVisitComponent,
    FundPowerRefuseReasonsComponent,
    FundPowerFollowUpComponent,
    FundPowerFinalApprovalComponent,
    FundPowerSegmentationComponent,
  ],
  imports: [
    CommonModule,
    FundPowerRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
    CheckTabRolePipe,
    CheckButtonRolePipe,
    ViewPdfFilesModule,
  ],
})
export class FundPowerModule {}
