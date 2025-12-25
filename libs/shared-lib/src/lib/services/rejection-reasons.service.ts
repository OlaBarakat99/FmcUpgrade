import { ElementRef, Injectable, OnDestroy } from '@angular/core';
import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { BehaviorSubject, lastValueFrom, Observable, of } from 'rxjs';
import { FundingRequestService } from './funding-request.service';

@Injectable({
  providedIn: 'root',
})
@UntilDestroy({ checkProperties: true })
export class RejectionReasonsService implements OnDestroy {
  private fundformSubject = new BehaviorSubject<FormGroup | null>(null);
  fundForm$ = this.fundformSubject.asObservable();
  private customerformSubject = new BehaviorSubject<FormGroup | null>(null);
  customerform$ = this.customerformSubject.asObservable();
  private customerBtnSubject = new BehaviorSubject<boolean>(false);
  customerBtn$ = this.customerBtnSubject.asObservable();
  private guarFormSubject = new BehaviorSubject<FormGroup | null>(null);
  guarForm$ = this.guarFormSubject.asObservable();
  private guarBtnsSubject = new BehaviorSubject<boolean>(false);
  guarBtns$ = this.guarBtnsSubject.asObservable();
  private orgformSubject = new BehaviorSubject<FormGroup | null>(null);
  orgform$ = this.orgformSubject.asObservable();
  private orgBtnsSubject = new BehaviorSubject<boolean>(false);
  orgBtns$ = this.orgBtnsSubject.asObservable();
  private guarVisitformSubject = new BehaviorSubject<FormGroup | null>(null);
  guarVisitform$ = this.guarVisitformSubject.asObservable();
  private buttonRefs: { [key: string]: ElementRef<HTMLButtonElement>[] } = {};

  private removeGuarBtnSubject = new BehaviorSubject(true);
  removeGuarBtnState$ = this.removeGuarBtnSubject.asObservable();

  rejectionControlsArray: any[] = [];
  fundPersonalForm!: FormGroup;
  guarVisitform!: FormGroup;
  pervState!: string;
  docsEditFlag: boolean = true;
  private pervStateSubject = new BehaviorSubject<string>('');
  pervState$ = this.pervStateSubject.asObservable();
  constructor(private fundService: FundingRequestService) {
    this.fundForm$.pipe(untilDestroyed(this)).subscribe((res) => {
      if (res) this.fundPersonalForm = res;
    });
    this.pervState$.pipe(untilDestroyed(this)).subscribe((res) => {
      this.pervState = res;
      if (this.pervState === 'REFUSED') this.docsEditFlag = false;
      else this.docsEditFlag = true;
    });
    this.guarVisitform$.pipe(untilDestroyed(this)).subscribe((res) => {
      if (res) {
        this.guarVisitform = res;
      }
    });
  }

  ngOnDestroy(): void {
    this.clearState();
  }

  setButtonReferences(buttonRefs: { [key: string]: ElementRef<HTMLButtonElement>[] }) {
    this.buttonRefs = buttonRefs;
  }

  disableButton(buttonType: string) {
    this.updateButtonState(buttonType, true);
  }

  enableButton(buttonType: string) {
    this.updateButtonState(buttonType, false);
  }

  private updateButtonState(buttonType: string, disabled: boolean) {
    if (this.buttonRefs[buttonType]) {
      this.buttonRefs[buttonType].forEach((button) => {
        button.nativeElement.disabled = disabled;
      });
    }
  }

  setCutomerForm(form: FormGroup) {
    this.customerformSubject.next(form);
  }
  setCutomerBtn(flag: boolean) {
    this.customerBtnSubject.next(flag);
  }
  setGuarForm(form: FormGroup) {
    this.guarFormSubject.next(form);
  }
  setGuarBtn(flag: boolean) {
    this.guarBtnsSubject.next(flag);
  }
  setOrgForm(form: FormGroup) {
    this.orgformSubject.next(form);
  }
  setOrgBtn(flag: boolean) {
    this.orgBtnsSubject.next(flag);
  }
  setFundForm(form: FormGroup) {
    this.fundformSubject.next(form);
  }
  setguarVisitform(form: FormGroup) {
    this.guarVisitformSubject.next(form);
  }
  setpervState(form: string) {
    this.pervStateSubject.next(form);
  }
  setRemoveButtonState(action: boolean) {
    this.removeGuarBtnSubject.next(action);
  }

  async getAllRejectionData() {
    try {
      this.rejectionControlsArray = (
        await lastValueFrom(
          this.fundService.getRejectionData(
            this.fundPersonalForm.get('fundInfo.ticketId')!.value
          )
        )
      ).result;
      this.disableAllForms();
      if (this.rejectionControlsArray.length) {
        this.docsRejection = [];
        this.enableControls();
      }
    } catch (error) {
      console.error('Error fetching rejection data', error);
    }
  }

  disableAllForms() {
    this.disableForm(this.fundForm$);
    this.disableForm(this.orgform$);
    this.disableForm(this.customerform$);
    this.disableForm(this.guarForm$);
    this.disableForm(this.guarVisitform$);
    this.getGuarantorsArray?.disable();
    this.getGuarantorsVisitsArray?.disable();
    this.disableButton('addGuarantorsButton');
    this.setRemoveButtonState(true);
  }
  enableAllForms() {
    this.enableForm(this.fundForm$);
    this.enableForm(this.orgform$);
    this.enableForm(this.customerform$);
    this.enableForm(this.guarForm$);
    this.getGuarantorsArray?.enable();
    this.setRemoveButtonState(false);
  }
  private disableForm(form$: Observable<FormGroup | null>) {
    form$.pipe(untilDestroyed(this)).subscribe((form) => {
      if (form) form.disable();
    });
  }
  private enableForm(form$: Observable<FormGroup | null>) {
    form$.pipe(untilDestroyed(this)).subscribe((form) => {
      if (form) form.enable();
    });
  }

  enableControls() {
    const correctStatus = 'O';
    this.disableAllForms();
    this.rejectionControlsArray.forEach((ele) => {
      if (ele.status === correctStatus) {
        const form$ = this.getFormObservableForItemId(ele.itemId, ele);
        form$.pipe(untilDestroyed(this)).subscribe((form) => {
          if (form) {
            this.enableControlByItemId(ele.itemId, form, ele.itemName);
          }
        });
      }
    });
  }

  private enableControlByItemId(itemId: number, form: FormGroup, itemName: string) {
    if (itemId === 401) {
      this.enableControl(form, itemName);
    } else if (itemId === 202 || itemId === 403) {
      ['stName', 'ndName', 'rdName', 'thName'].forEach((controlName) => {
        this.enableControl(form, controlName);
      });
    } else if (itemId === 303) {
      ['econCode1', 'econCode2', 'econCode3'].forEach((controlName) => {
        this.enableControl(form, controlName);
      });
    } else if (itemId === 601) {
      this.enableGrantVisitAddressControls();
    } else {
      this.enableControl(form, itemName);
    }
  }

  enableControl(form: FormGroup, controlName: string) {
    const control = this.getFormControlRecursively(form, controlName);
    if (control) {
      control.enable();
    } else {
      console.error('Control not found for name:', controlName);
    }
  }

  get getGuarantorsArray() {
    return this.fundPersonalForm?.get('guarantors') as FormArray;
  }

  enableGrantIdnoControls() {
    this.getGuarantorsArray.controls.forEach((control) => {
      const grantIdnoControl = control.get('grantIdno');
      if (grantIdnoControl) {
        grantIdnoControl.enable();
      }
    });
  }
  get getGuarantorsVisitsArray() {
    return this.guarVisitform?.get('guarantorsVisit') as FormArray;
  }

  enableGrantVisitAddressControls() {
    if (!this.getGuarantorsVisitsArray) return;
    this.getGuarantorsVisitsArray.controls.forEach((control) => {
      const grantAddressControl = control.get('address');
      if (grantAddressControl) {
        grantAddressControl.enable();
      }
    });
  }
  setAllBtnsFalse() {
    this.setCutomerBtn(false);
    this.setOrgBtn(false);
    this.setGuarBtn(false);
  }
  getFormObservableForItemId(
    itemId: number,
    item: any
  ): Observable<FormGroup<any> | null> {
    if (itemId >= 100 && itemId < 200) {
      return this.fundForm$;
    } else if (itemId >= 200 && itemId < 300) {
      this.setCutomerBtn(true);
      return this.customerform$;
    } else if (itemId >= 300 && itemId < 400) {
      this.setOrgBtn(true);
      return this.orgform$;
    } else if (itemId >= 400 && itemId < 500) {
      this.setGuarBtn(true);
      return this.guarForm$;
    } else if (itemId >= 500 && itemId < 600) {
      this.setRemoveButtonState(false);
      this.enableButton('addGuarantorsButton');
      return of(null);
    } else if (itemId === 601) {
      return this.guarVisitform$;
    } else if (itemId >= 700 && itemId < 800) {
      this.setDocsRejection(item);
      return of(null);
    } else {
      console.log('Item ID is outside the specified ranges');
      return of(null);
    }
  }
  docsRejection: any;
  setDocsRejection(item: any) {
    const docsRejection = item.ids.map(Number);
    docsRejection.forEach((doc: any) => this.docsRejection.push(doc));
    this.docsRejection = this.ensureUniqueValues(this.docsRejection);
  }
  getDocsRejection() {
    return this.docsRejection;
  }
  ensureUniqueValues(arr: number[]): number[] {
    return Array.from(new Set(arr));
  }
  getFormControlRecursively(
    formGroup: FormGroup | FormArray,
    controlName: string
  ): AbstractControl | null {
    if (formGroup.get(controlName)) {
      return formGroup.get(controlName);
    }

    for (const key of Object.keys(formGroup.controls)) {
      const nestedControl = formGroup.get(key);
      if (nestedControl instanceof FormGroup || nestedControl instanceof FormArray) {
        const result = this.getFormControlRecursively(nestedControl, controlName);
        if (result) {
          return result;
        }
      }
    }

    return null;
  }

  clearState() {
    this.customerformSubject.next(null);
    this.guarFormSubject.next(null);
    this.orgformSubject.next(null);
    this.fundformSubject.next(null);
    this.guarVisitformSubject.next(null);
    this.buttonRefs = {};
    this.setpervState('');
  }
}
