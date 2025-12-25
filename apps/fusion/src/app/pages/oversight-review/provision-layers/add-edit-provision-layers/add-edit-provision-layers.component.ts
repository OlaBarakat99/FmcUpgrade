import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-provision-layers',
    templateUrl: './add-edit-provision-layers.component.html',
    styleUrls: ['./add-edit-provision-layers.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditProvisionLayersComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE';
  editObject: any = {};
  provisionLayersForm!: FormGroup;
  userSession!: LoginResponseModel;
  calcPeriodList: any;
  calcMethodList: any;
  isModal: boolean = false;

  constructor(
    injector: Injector,
    private portfolioService: PortfolioService,
    private lookupService: ApplicationLookupsService,
    private dialogRef: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROVISION-LAYERS-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createProvisionLayersForm();
    this.getParamsOnStart();
    this.getAllLookups();
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['prodType'] && data['loanType']) {
          console.log(data);
          let allData = (
            await lastValueFrom(
              this.portfolioService.getAllProvisionByProdAndLoan(
                data['prodType'],
                data['loanType']
              )
            )
          )?.result;
          let provisionLayersData = allData;
          this.populateBasicData(provisionLayersData);

          this.getActivatedRoute()
            .params.pipe(untilDestroyed(this))
            .subscribe(async (data) => {
              if (data && data['prodType'] && data['loanType']) {
                this.provisionLayersForm
                  .get('prodType')
                  .setValue(parseInt(data['prodType']));
                this.provisionLayersForm
                  .get('loanType')
                  .setValue(parseInt(data['loanType']));
                this.provisionLayersForm.get('regionArea').setValue(0);
              }
            });

          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.provisionLayersForm.disable();
            console.log(this.provisionLayersForm);
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  getAllLookups() {
    forkJoin([
      this.lookupService.getPenaltyCalcMethod(),
      this.lookupService.getPenaltyCalcTypes(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.calcMethodList = data[0].result;
        this.calcPeriodList = data[1].result;
      });
  }

  dataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        seq: [data.seq],
        descrption: [data.descrption],
        fromDay: [data.fromDay],
        toDay: [data.toDay],
        calcRate: [data.calcRate],
      });
    } else {
      return this.getFormBuilder.group({
        seq: [null],
        descrption: [null, Validators.required],
        fromDay: [null, Validators.required],
        toDay: [null, Validators.required],
        calcRate: [null, Validators.required],
      });
    }
  }
  dayValueChange(idx: any) {
    const fromControl = this.getDataArray().at(idx).get('fromDay');
    const toControl = this.getDataArray().at(idx).get('toDay');
    this.fromToValidation(fromControl, toControl);
  }
  fromToValidation(controlFrom, controlTo) {
    const value1 = controlFrom.value;
    const value2 = controlTo.value;
    if (value1 > value2) {
      controlTo.markAsTouched();
      controlTo.markAsDirty();
      controlTo.setErrors({ fromGreaterThanTo: true }, { emitEvent: true });
    } else {
      controlTo.setErrors(null);
    }
  }
  getDataArray() {
    return this.provisionLayersForm.get('data') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  clearDataArrayItem() {
    this.getDataArray().removeAt(0);
    this.getDataArray().push(this.dataArrayItem());
  }

  populateBasicData(provisionLayersData: any) {
    ``;
    if (provisionLayersData) {
      this.provisionLayersForm.patchValue(provisionLayersData);

      this.getDataArray().removeAt(0);
      if (provisionLayersData.data?.length == 0) {
        this.addDataArrayItem();
      } else {
        provisionLayersData.data?.forEach((ele: any) => {
          this.getDataArray().push(
            this.getFormBuilder.group({
              seq: [ele.seq],
              descrption: [ele.descrption],
              fromDay: [ele.fromDay],
              toDay: [ele.toDay],
              calcRate: [ele.calcRate],
            })
          );
        });
      }
    }
  }

  createProvisionLayersForm() {
    this.provisionLayersForm = this.getFormBuilder.group({
      calcPeriod: [null, Validators.required],
      calcMethod: [null, Validators.required],
      loanType: [null],
      prodType: [null],
      regionArea: [0],
      data: this.getFormBuilder.array([
        this.getFormBuilder.group({
          seq: [null],
          descrption: [null, Validators.required],
          fromDay: [null, Validators.required],
          toDay: [null, Validators.required],
          calcRate: [null, Validators.required],
        }),
      ]),
    });
  }

  closeModal() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  closeDialog() {
    this.getRouter().navigate(['/oversight-review/provision-layers']);
  }

  update() {
    const provisionData = this.provisionLayersForm.getRawValue();
    provisionData.data?.map((ele: any, index: number) => {
      ele.seq == null ? (ele.seq = index + 1) : (ele.seq = ele.seq);
    });
    this.portfolioService
      .updateProvisionLayers(provisionData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (this.isModal) {
          this.dialogRef.close({ cancel: false, confirm: true });
        } else {
          this.closeDialog();
        }
      });
  }
}
