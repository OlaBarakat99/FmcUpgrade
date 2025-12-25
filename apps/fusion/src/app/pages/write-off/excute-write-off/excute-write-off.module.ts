import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ExcuteWriteOffRoutingModule } from './excute-write-off-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { ExcuteWriteOffComponent } from './excute-write-off.component';

@NgModule({
  declarations: [ExcuteWriteOffComponent],
  imports: [
    CommonModule,
    ExcuteWriteOffRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class ExcuteWriteOffModule {}
