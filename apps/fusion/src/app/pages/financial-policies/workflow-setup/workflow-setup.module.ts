import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { WorkflowSetupRoutingModule } from './workflow-setup-routing.module';
import { WorkflowSetupComponent } from './workflow-setup.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { WorkflowSetupAddEditComponent } from './workflow-setup-add-edit/workflow-setup-add-edit.component';
import { ReviewModalComponent } from './components/review-modal/review-modal.component';
import { PermissionModalComponent } from './components/permission-modal/permission-modal.component';
import { AcceptProcedureModalComponent } from './components/accept-procedure-modal/accept-procedure-modal.component';
import { RequestInfoModalComponent } from './components/request-info-modal/request-info-modal.component';

@NgModule({
  declarations: [
    WorkflowSetupComponent,
    WorkflowSetupAddEditComponent,
    ReviewModalComponent,
    PermissionModalComponent,
    AcceptProcedureModalComponent,
    RequestInfoModalComponent,
  ],
  imports: [
    CommonModule,
    WorkflowSetupRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [
    WorkflowSetupComponent,
    WorkflowSetupAddEditComponent,
    ReviewModalComponent,
    PermissionModalComponent,
    AcceptProcedureModalComponent,
    RequestInfoModalComponent,
  ],
})
export class WorkflowSetupModule {}
