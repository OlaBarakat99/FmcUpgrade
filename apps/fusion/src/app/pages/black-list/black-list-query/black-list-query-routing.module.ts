import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BlackListQueryComponent } from './black-list-query.component';

const routes: Routes = [{ path: '', component: BlackListQueryComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BlackListQueryRoutingModule {}
