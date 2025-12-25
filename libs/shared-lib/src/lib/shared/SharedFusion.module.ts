import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { NgxSpinnerModule } from 'ngx-spinner';
import { PrimeNgModule } from './PrimeNg.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxPermissionsModule } from 'ngx-permissions';
import { PipesModule } from './pipes/PipesModule.module';
import { DirectivesModule } from './directives/DirectivesModule.module';
import { NgxPrintModule } from 'ngx-print';
import { MenuModule } from 'primeng/menu';
import { NgOtpInputModule } from 'ng-otp-input';
import { RouterModule } from '@angular/router';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { PdfJsViewerModule } from 'ng2-pdfjs-viewer';
@NgModule({
  imports: [
    CommonModule,
    PrimeNgModule,
    NgxSpinnerModule,
    TranslateModule,
    PipesModule,
    DirectivesModule,
    FormsModule,
    RouterModule,
    ReactiveFormsModule,
    NgxPermissionsModule,
    NgxPrintModule,
    MenuModule,
    NgOtpInputModule,
    PdfViewerModule,
    PdfJsViewerModule.forRoot(),
  ],
  exports: [
    CommonModule,
    PrimeNgModule,
    NgxSpinnerModule,
    TranslateModule,
    PipesModule,
    DirectivesModule,
    FormsModule,
    RouterModule,
    ReactiveFormsModule,
    NgxPermissionsModule,
    // NgxIntlTelInputModule,
    NgxPrintModule,
    NgOtpInputModule,
    PdfViewerModule,
    PdfJsViewerModule,
  ],
})
export class SharedFusionModule {}
