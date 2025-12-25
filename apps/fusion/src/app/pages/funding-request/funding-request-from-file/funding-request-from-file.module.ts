import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundingRequestFromFileRoutingModule } from './funding-request-from-file-routing.module';
import { FundingRequestFromFileComponent } from './funding-request-from-file.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';


@NgModule({
  declarations: [FundingRequestFromFileComponent],
  imports: [
    CommonModule,
    FundingRequestFromFileRoutingModule,
    SharedFusionModule,
    UiComponentsModule
  ]
})
export class FundingRequestFromFileModule { }
