import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';


import { MerchantsRoutingModule } from './merchants-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { MerchantsComponent } from './merchants.component';
import { MerchantsAddEditComponent } from './merchants-add-edit/merchants-add-edit.component';


@NgModule({
  declarations: [MerchantsComponent, MerchantsAddEditComponent],
  imports: [
    CommonModule,
    MerchantsRoutingModule,
    SharedFusionModule,
    UiComponentsModule
  ]
})
export class MerchantsModule { }
