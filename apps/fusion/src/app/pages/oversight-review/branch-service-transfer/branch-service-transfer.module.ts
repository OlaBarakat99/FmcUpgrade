import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchServiceTransferRoutingModule } from './branch-service-transfer-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { BranchServiceTransferComponent } from './branch-service-transfer.component';

@NgModule({
  declarations: [BranchServiceTransferComponent],
  imports: [
    CommonModule,
    BranchServiceTransferRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class BranchServiceTransferModule {}
