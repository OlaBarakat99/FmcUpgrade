import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MerchantProductsRoutingModule } from './merchant-products-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { MerchantProductsComponent } from './merchant-products.component';
import { MerchantProductsAddEditComponent } from './merchant-products-add-edit/merchant-products-add-edit.component';

@NgModule({
  declarations: [MerchantProductsComponent, MerchantProductsAddEditComponent],
  imports: [
    CommonModule,
    MerchantProductsRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class MerchantProductsModule {}
