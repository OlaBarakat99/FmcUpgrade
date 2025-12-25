import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PrepareWriteOffComponent } from './prepare-write-off.component';

const routes: Routes = [{ path: '', component: PrepareWriteOffComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PrepareWriteOffRoutingModule {}
