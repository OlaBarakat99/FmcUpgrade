import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'recieve-books-item',
    loadChildren: () =>
      import('./recieve-books/recieve-books.module').then((m) => m.RecieveBooksModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.RECEIVE_BOOKS_ITEM,
      permissions: {
        only: [FusionAppScreens.RECEIVE_BOOKS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BooksRoutingModule {}
