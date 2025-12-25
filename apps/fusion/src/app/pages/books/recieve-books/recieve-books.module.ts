import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RecieveBooksRoutingModule } from './recieve-books-routing.module';
import { RecieveBooksComponent } from './recieve-books.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { AssignBookItemComponent } from './assign-book-item/assign-book-item.component';
import { RecieveBookItemComponent } from './recieve-book-item/recieve-book-item.component';

@NgModule({
  declarations: [
    RecieveBooksComponent,
    AssignBookItemComponent,
    RecieveBookItemComponent,
  ],
  imports: [
    CommonModule,
    RecieveBooksRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class RecieveBooksModule {}
