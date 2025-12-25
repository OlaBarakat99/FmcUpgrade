import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CustomerRoutingModule } from './customer-routing.module';
import { AddEditCustomerComponent } from './add-edit-customer/add-edit-customer.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { CustomerComponent } from './customer.component';
import { CustomerInfoComponent } from './customer-info/customer-info.component';
import { AddEditGuarComponent } from './add-edit-guar/add-edit-guar.component';

@NgModule({
  declarations: [
    CustomerComponent,
    AddEditCustomerComponent,
    AddEditGuarComponent,
    CustomerInfoComponent,
  ],
  imports: [CommonModule, CustomerRoutingModule, SharedFusionModule, UiComponentsModule],
  exports: [
    CustomerComponent,
    AddEditCustomerComponent,
    AddEditGuarComponent,
    CustomerInfoComponent,
  ],
})
export class CustomerModule {}
