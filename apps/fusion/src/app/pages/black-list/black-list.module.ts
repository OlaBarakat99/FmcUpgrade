import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BlackListRoutingModule } from './black-list-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [CommonModule, BlackListRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class BlackListModule {}
