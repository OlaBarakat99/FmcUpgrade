import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ViewPdfFilesComponent } from './view-pdf-files/view-pdf-files.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [ViewPdfFilesComponent],
  imports: [CommonModule, SharedFusionModule],
  exports: [ViewPdfFilesComponent],
})
export class ViewPdfFilesModule {}
