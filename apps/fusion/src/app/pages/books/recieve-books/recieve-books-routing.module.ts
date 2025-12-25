import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RecieveBooksComponent } from './recieve-books.component';
import { AssignBookItemComponent } from './assign-book-item/assign-book-item.component';
import { RecieveBookItemComponent } from './recieve-book-item/recieve-book-item.component';

const routes: Routes = [
  { path: '', component: RecieveBooksComponent },
  {
    path: 'assign-book-item/:bookCode',
    component: AssignBookItemComponent,
  },
  {
    path: 'recieve-book-item',
    component: RecieveBookItemComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RecieveBooksRoutingModule {}
