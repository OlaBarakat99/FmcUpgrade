import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { FundingDownloadDocsRoutingModule } from './funding-download-docs-routing.module';
import { FundingDownloadDocsComponent } from './funding-download-docs.component';

@NgModule({
  declarations: [FundingDownloadDocsComponent],
  imports: [
    CommonModule,
    FundingDownloadDocsRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class FundingDownloadDocsModule {}

