import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CurrencyRoutingModule } from './currency-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddEditCurrencyComponent } from './add-edit-currency/add-edit-currency.component';
import { CurrencyComponent } from './currency.component';

@NgModule({
  declarations: [AddEditCurrencyComponent,CurrencyComponent],
  imports: [
    CommonModule,
    CurrencyRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class CurrencyModule {}
