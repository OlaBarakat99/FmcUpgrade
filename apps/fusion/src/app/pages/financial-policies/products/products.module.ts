import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProductsRoutingModule } from './products-routing.module';
import { ProductsComponent } from './products.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { ProductsAddEditComponent } from './products-add-edit/products-add-edit.component';
import { FinancingProductComponent } from './components/financing-product/financing-product.component';
import { FinancingSlidesComponent } from './components/financing-slides/financing-slides.component';
import { PaymentPriorityComponent } from './components/payment-priority/payment-priority.component';
import { LateFinesComponent } from './components/late-fines/late-fines.component';
import { AddSlideModalComponent } from './components/add-slide-modal/add-slide-modal.component';
import { FinancingExpensesModalComponent } from './components/financing-expenses-modal/financing-expenses-modal.component';
import { SlideRequestDocsModalComponent } from './components/slide-request-docs-modal/slide-request-docs-modal.component';
import { SlideShapesModalComponent } from './components/slide-shapes-modal/slide-shapes-modal.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { UserPermissionModalComponent } from './components/user-permission-modal/user-permission-modal.component';
import { PermissionsTabComponent } from './components/permissions-tab/permissions-tab.component';
import { FinancialAccountsComponent } from './components/financial-accounts/financial-accounts.component';
import { AdditionalInfoComponent } from './components/additional-info/additional-info.component';
import { RenewTermsComponent } from './components/renew-terms/renew-terms.component';
@NgModule({
  declarations: [
    ProductsComponent,
    ProductsAddEditComponent,
    FinancingProductComponent,
    FinancingSlidesComponent,
    PaymentPriorityComponent,
    LateFinesComponent,
    AddSlideModalComponent,
    FinancingExpensesModalComponent,
    SlideRequestDocsModalComponent,
    SlideShapesModalComponent,
    UserPermissionModalComponent,
    PermissionsTabComponent,
    FinancialAccountsComponent,
    AdditionalInfoComponent,
    RenewTermsComponent,
  ],
  imports: [
    CommonModule,
    ProductsRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
    DragDropModule,
  ],
  exports: [
    ProductsComponent,
    ProductsAddEditComponent,
    FinancingProductComponent,
    FinancingSlidesComponent,
    PaymentPriorityComponent,
    LateFinesComponent,
    AddSlideModalComponent,
    FinancingExpensesModalComponent,
    SlideRequestDocsModalComponent,
    SlideShapesModalComponent,
    UserPermissionModalComponent,
    PermissionsTabComponent,
    FinancialAccountsComponent,
    AdditionalInfoComponent,
    RenewTermsComponent,
  ],
})
export class ProductsModule {}
