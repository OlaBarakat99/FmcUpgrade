import { Injectable } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { Observable } from 'rxjs';
import { DialogCommentsComponent } from '../../../../../apps/fusion/src/app/pages/funding-request/shared-dialog-comments/dialog-comments.component';
import { ViewPdfFilesComponent } from '@microSharedLib/shared/UI-Components/view-pdf-files/view-pdf-files/view-pdf-files.component';

@Injectable({
  providedIn: 'root',
})
export class FundDialogService {
  constructor(private dialogService: DialogService) {}

  /**
   * Shows the comments dialog
   * @param id Button ID
   * @param serviceId Service ID
   * @param ticketId Ticket ID
   * @param loanDataRef loanDataRef
   *
   */
  showCommentsDialog(
    id: string,
    serviceId: string,
    ticketId: string,
    data?: any,
    loanDataRef?: any
  ): Observable<any> {
    const ref = this.dialogService.open(DialogCommentsComponent, {
      width: '75vw',
      height: '75vh',
      showHeader: false,
      modal: true,
      closable: true,
      closeOnEscape: true,
      data: { id, serviceId, ticketId, data, loanDataRef },
    });

    return ref.onClose;
  }

  /**
   * Shows PDF viewer dialog
   * @param pdfFileUrl URL of the PDF file
   * @param messagePrefix Translation prefix
   * @param headerTemplate Header template
   * @param footerTemplate Footer template
   * @param langKey Language key
   */
  showPdfViewer(
    pdfFileUrl: string,
    messagePrefix: string,
    headerTemplate: any,
    footerTemplate: any,
    langKey: string
  ): void {
    this.dialogService.open(ViewPdfFilesComponent, {
      width: '75vw',
      height: '75vh',
      showHeader: false,
      modal: true,
      rtl: true,
      closable: true,
      closeOnEscape: true,
      data: {
        pdfFileUrl,
        messagePrefix,
        headerActionTemp: headerTemplate,
        footerActionTemp: footerTemplate,
        localStorageLangKey: langKey,
      },
    });
  }
}
