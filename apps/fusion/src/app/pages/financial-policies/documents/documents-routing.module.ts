import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddEditDocumentsComponent } from './add-edit-documents/add-edit-documents.component';
import { DocumentsComponent } from './documents.component';

const routes: Routes = [
  { path: '', component: DocumentsComponent },
  { path: 'add', component: AddEditDocumentsComponent },
  { path: 'edit/:id/:type', component: AddEditDocumentsComponent },
  { path: 'view/:id/:type/:mode', component: AddEditDocumentsComponent },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DocumentsRoutingModule {}
