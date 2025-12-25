import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DocumentsRoutingModule } from './documents-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddEditDocumentsComponent } from './add-edit-documents/add-edit-documents.component';
import { DocumentsComponent } from './documents.component';

@NgModule({
  declarations: [DocumentsComponent, AddEditDocumentsComponent],
  imports: [
    CommonModule,
    DocumentsRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [DocumentsComponent, AddEditDocumentsComponent],
})
export class DocumentsModule {}
