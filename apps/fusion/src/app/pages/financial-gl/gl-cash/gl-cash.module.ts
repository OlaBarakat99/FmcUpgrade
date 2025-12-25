import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GlCashRoutingModule } from './gl-cash-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddEditGlCashComponent } from './add-edit-gl-cash/add-edit-gl-cash.component';
import { GlCashComponent } from './gl-cash.component';
import { transferUsrToBrComponent } from './transfer-usr-to-br/transfer-usr-to-br.component';
import { TellerPermsComponent } from './teller-perms/teller-perms.component';

@NgModule({
  declarations: [
    AddEditGlCashComponent,
    GlCashComponent,
    transferUsrToBrComponent,
    TellerPermsComponent,
  ],
  imports: [CommonModule, GlCashRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class GlCashModule {}
