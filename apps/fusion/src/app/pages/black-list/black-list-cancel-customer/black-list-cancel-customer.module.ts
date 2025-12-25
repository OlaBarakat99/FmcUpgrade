import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BlackListCancelCustomerRoutingModule } from './black-list-cancel-customer-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { BlackListCancelCustomerComponent } from './black-list-cancel-customer.component';


@NgModule({
  declarations: [BlackListCancelCustomerComponent],
  imports: [
    CommonModule,
    BlackListCancelCustomerRoutingModule,
    UiComponentsModule,
    SharedFusionModule
  ]
})
export class BlackListCancelCustomerModule { }
