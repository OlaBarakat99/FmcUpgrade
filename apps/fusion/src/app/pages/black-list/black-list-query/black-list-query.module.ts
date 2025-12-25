import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BlackListQueryRoutingModule } from './black-list-query-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { BlackListQueryComponent } from './black-list-query.component';

@NgModule({
  declarations: [BlackListQueryComponent],
  imports: [
    CommonModule,
    BlackListQueryRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class BlackListQueryModule {}
