import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LoanOfficeServiceTransferRoutingModule } from './loan-office-service-transfer-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { LoanOfficeServiceTransferComponent } from './loan-office-service-transfer.component';

@NgModule({
  declarations: [LoanOfficeServiceTransferComponent],
  imports: [
    CommonModule,
    LoanOfficeServiceTransferRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class LoanOfficeServiceTransferModule {}
