import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ApproveProcessRoutingModule } from './approve-process-routing.module';
import { ApproveProcessComponent } from './approve-process.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { ApproveProcessAddEditComponent } from './approve-process-add-edit/approve-process-add-edit.component';
import { ReviewBtnsComponent } from './modals/review-btns/review-btns.component';
import { ReviewDocsComponent } from './modals/review-docs/review-docs.component';
import { ReviewLoanComponent } from './modals/review-loan/review-loan.component';
import { LoanRolesComponent } from './modals/loan-roles/loan-roles.component';

@NgModule({
  declarations: [
    ApproveProcessComponent,
    ApproveProcessAddEditComponent,
    ReviewBtnsComponent,
    ReviewDocsComponent,
    ReviewLoanComponent,
    LoanRolesComponent,
  ],
  imports: [
    CommonModule,
    ApproveProcessRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class ApproveProcessModule {}
