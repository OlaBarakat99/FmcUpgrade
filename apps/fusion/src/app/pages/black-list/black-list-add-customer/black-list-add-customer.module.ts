import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BlackListAddCustomerRoutingModule } from './black-list-add-customer-routing.module';
import { BlackListAddCustomerComponent } from './black-list-add-customer.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';


@NgModule({
  declarations: [BlackListAddCustomerComponent],
  imports: [
    CommonModule,
    BlackListAddCustomerRoutingModule,
    UiComponentsModule,
    SharedFusionModule
  ]
})
export class BlackListAddCustomerModule { }
