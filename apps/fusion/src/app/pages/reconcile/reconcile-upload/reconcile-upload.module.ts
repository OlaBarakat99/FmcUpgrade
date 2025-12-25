import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReconcileUploadRoutingModule } from './reconcile-upload-routing.module';
import { ReconcileUploadComponent } from './reconcile-upload.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [ReconcileUploadComponent],
  imports: [
    CommonModule,
    ReconcileUploadRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class ReconcileUploadModule {}
