import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClientInquiryRoutingModule } from './client-inquiry-routing.module';
import { ClientInquiryComponent } from './client-inquiry.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [ClientInquiryComponent],
  imports: [
    CommonModule,
    ClientInquiryRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [ClientInquiryComponent],
})
export class ClientInquiryModule {}
