import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BanksRoutingModule } from './banks-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddEditBanksComponent } from './add-edit-banks/add-edit-banks.component';
import { BanksComponent } from './banks.component';

@NgModule({
  declarations: [BanksComponent, AddEditBanksComponent],
  imports: [CommonModule, BanksRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class BanksModule {}
