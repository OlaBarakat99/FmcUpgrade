import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { ErrorMessageComponent } from './error-message/error-message.component';
import { ErrorMessagesContainerComponent } from './error-messages-container/error-messages-container.component';
import { GridContainerComponent } from './grid-container/grid-container.component';
import { FormValidationErrorComponent } from './form-validation-error/form-validation-error.component';
import { BreadcrumbComponent } from './breadcrumb/breadcrumb.component';
import { SharedFusionModule } from '../SharedFusion.module';
import { TableNotDataFoundComponent } from './table-not-data-found/table-not-data-found.component';
import { TableMenuActionsComponent } from './table-menu-actions/table-menu-actions.component';
import { DynamicPopUpReadOnlyComponent } from './dynamic-popup-readonly/dynamic-popup-readonly.component';
import { BasicUiComponent } from './basic-ui-component/basic-ui.component';
import { UploadComponent } from './upload-component/upload.component';
import { IdNumberComponent } from './id-number-component/id-number.component';

// import { FullCalendarModule } from 'primeng/fullcalendar';
@NgModule({
  declarations: [
    ErrorMessageComponent,
    ErrorMessagesContainerComponent,
    GridContainerComponent,
    BreadcrumbComponent,
    FormValidationErrorComponent,
    TableNotDataFoundComponent,
    TableMenuActionsComponent,
    DynamicPopUpReadOnlyComponent,
    BasicUiComponent,
    UploadComponent,
    IdNumberComponent,
  ],
  imports: [CommonModule, SharedFusionModule],
  exports: [
    ErrorMessageComponent,
    ErrorMessagesContainerComponent,
    GridContainerComponent,
    BreadcrumbComponent,
    FormValidationErrorComponent,
    TableNotDataFoundComponent,
    TableMenuActionsComponent,
    DynamicPopUpReadOnlyComponent,
    BasicUiComponent,
    UploadComponent,
    IdNumberComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class UiComponentsModule {}
