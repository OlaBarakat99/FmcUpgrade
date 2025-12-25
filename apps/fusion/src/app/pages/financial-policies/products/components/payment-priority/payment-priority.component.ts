import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-payment-priority',
    templateUrl: './payment-priority.component.html',
    styleUrls: ['./payment-priority.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PaymentPriorityComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' | 'VIEW';
  debtList: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private productService: ProductsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PRODUCTS-ADD-EDIT.MESSAGES';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getDebtData();
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  onDrop(event: CdkDragDrop<string[]>) {
    if (event.previousContainer.id === event.container.id) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

  getDebtData() {
    this.productService
      .getPaymentPeriorty(
        this.formInstance.get('prodBasicInfo.prodType').value,
        this.formInstance.get('prodBasicInfo.loanType').value
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.debtList = data.result;
        this.rowTotalCount = data.result.length ?? 0;
      });
  }

  save() {
    let finalData = this.debtList.map((ele, idx) => {
      let item = {
        prodType: ele.prodType,
        loanType: ele.loanType,
        payType: ele.payType,
        seq: idx + 1,
      };
      return item;
    });
    this.productService
      .updateProductPayPeriorty(finalData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.getAlertToaster().showToastSuccess('', 'Payment periorty list updated');
          this.getDebtData();
        } else {
          this.getAlertToaster().showToastError(
            '',
            'Cannot update payment periorty list'
          );
        }
      });
  }
}
