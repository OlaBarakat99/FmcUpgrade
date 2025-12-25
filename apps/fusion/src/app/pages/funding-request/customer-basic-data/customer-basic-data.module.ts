import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CustomerBasicDataRoutingModule } from './customer-basic-data-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { CustomerBasicDataComponent } from './customer-basic-data.component';
import { AddEditCustomerBasicDataComponent } from './add-edit-customer-basic-data/add-edit-customer-basic-data.component';
import { CustomerModule } from '../customer/customer.module';
import { ViewCustomerBasicDataComponent } from './view-customer-basic-data/view-customer-basic-data.component';
import { AddEditCustomerAddressComponent } from './customer-address/add-edit-customer-address.component';
import { AddEditGuarBasicDataComponent } from './add-edit-guar-basic-data/add-edit-guar-basic-data.component';

@NgModule({
  declarations: [
    CustomerBasicDataComponent,
    AddEditCustomerBasicDataComponent,
    ViewCustomerBasicDataComponent,
    AddEditCustomerAddressComponent,
    AddEditGuarBasicDataComponent,
  ],
  imports: [
    CommonModule,
    CustomerBasicDataRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
    CustomerModule,
  ],
})
export class CustomerBasicDataModule {}
