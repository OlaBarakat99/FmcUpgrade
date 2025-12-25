import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PostponePremiumComponent } from './postpone-premiums.component';

const routes: Routes = [{ path: '', component: PostponePremiumComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PostponePremiumRoutingModule {}
