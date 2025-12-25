import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClientAcceptMesurmentsRoutingModule } from './client-accept-mesurments-routing.module';
import { ClientAcceptMesurmentsComponent } from './client-accept-mesurments.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [ClientAcceptMesurmentsComponent],
  imports: [
    CommonModule,
    ClientAcceptMesurmentsRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [ClientAcceptMesurmentsComponent],
})
export class ClientAcceptMesurmentsModule {}
