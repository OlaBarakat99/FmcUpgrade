import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RisksRoutingModule } from './risks-routing.module';
import { RisksSettingComponent } from './risks-setting/risks-setting.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [RisksSettingComponent],
  imports: [CommonModule, RisksRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class RisksModule {}
