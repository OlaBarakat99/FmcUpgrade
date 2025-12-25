import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PrepareWriteOffRoutingModule } from './prepare-write-off-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { PrepareWriteOffComponent } from './prepare-write-off.component';

@NgModule({
  declarations: [PrepareWriteOffComponent],
  imports: [
    CommonModule,
    PrepareWriteOffRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class PrepareWriteOffModule {}
