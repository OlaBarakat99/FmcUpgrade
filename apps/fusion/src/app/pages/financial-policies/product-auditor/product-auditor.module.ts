import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProductAuditorRoutingModule } from './product-auditor-routing.module';
import { ProductAuditorComponent } from './product-auditor.component';
import { AddEditProductAuditorComponent } from './add-edit-product-auditor/add-edit-product-auditor.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [
    ProductAuditorComponent,
    AddEditProductAuditorComponent],
  imports: [
    CommonModule,
    ProductAuditorRoutingModule,
    SharedFusionModule,
    UiComponentsModule
  ],
})
export class ProductAuditorModule {}
