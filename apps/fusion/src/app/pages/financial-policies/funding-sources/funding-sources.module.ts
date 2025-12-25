import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundingSourcesRoutingModule } from './funding-sources-routing.module';
import { AddEditFundingSourcesComponent } from './add-edit-funding-sources/add-edit-funding-sources.component';
import { FundingSourcesComponent } from './funding-sources.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [AddEditFundingSourcesComponent,FundingSourcesComponent],
  imports: [
    CommonModule,
    FundingSourcesRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class FundingSourcesModule {}
