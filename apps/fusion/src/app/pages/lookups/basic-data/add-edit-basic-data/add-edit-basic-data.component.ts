import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-basic-data',
    templateUrl: './add-edit-basic-data.component.html',
    styleUrls: ['./add-edit-basic-data.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditBasicDataComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  basicDataForm!: FormGroup;
  userSession!: LoginResponseModel;
  catIdLabel: string = '';
  catIdCode: string = null;

  constructor(injector: Injector, private lookupService: ApplicationLookupsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BASIC-DATA-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createBasicDataForm();
    this.getParamsOnStart();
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
        if (data && data['id']) {
          let allData = (
            await lastValueFrom(this.lookupService.getOneBasicData(data['id']))
          )?.result;
          let basicData = allData;
          this.catIdLabel = data['name'];
          this.catIdCode = data['id'];
          this.populateBasicData(basicData);

          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.basicDataForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(basicData: any) {
    if (basicData) {
      // this.catIdLabel = basicData[0].catId;
      this.getBasicDataArray().removeAt(0);
      basicData.forEach((ele: any) => {
        this.getBasicDataArray().push(
          this.getFormBuilder.group({
            catId: [ele.catId],
            codeId: [ele.codeId],
            nameAr: [ele.nameAr],
            nameEn: [ele.nameEn],
            refNo1: [ele.refNo1],
            notes: [ele.notes],
          })
        );
      });
    }
  }

  createBasicDataForm() {
    this.basicDataForm = this.getFormBuilder.group({
      items: this.getFormBuilder.array([
        this.getFormBuilder.group({
          catId: [''],
          codeId: ['', [Validators.required]],
          nameAr: ['', [Validators.required]],
          nameEn: ['', [Validators.required]],
          refNo1: ['', [Validators.required]],
          notes: [''],
        }),
      ]),
    });
  }

  basicDataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        catId: [data.catId],
        codeId: [data.code],
        nameAr: [data.arabicName],
        nameEn: [data.englishName],
        refNo1: [data.refNo1],
        notes: [data.notes],
      });
    } else {
      return this.getFormBuilder.group({
        catId: [this.catIdCode],
        codeId: [null],
        nameAr: [null],
        nameEn: [null],
        refNo1: [null],
        notes: [null],
      });
    }
  }

  getBasicDataArray() {
    return this.basicDataForm.get('items') as UntypedFormArray;
  }

  addBasicDataArrayItem() {
    this.getBasicDataArray().push(this.basicDataArrayItem());
  }

  removeBasicDataArrayItem(idx: number) {
    this.getBasicDataArray().removeAt(idx);
  }

  save() {
    if (this.basicDataForm.invalid) {
      this.basicDataForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const basicData = this.basicDataForm.getRawValue();

      this.lookupService
        .createBasicData(basicData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}CREATED-TEXT`)
          );
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.basicDataForm.invalid) {
      this.basicDataForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const basciData = this.basicDataForm.getRawValue();

      this.lookupService
        .updateBasicData(basciData.items)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}UPDATED-TEXT`)
          );
          this.closeDialog();
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/lookups/basic-data']);
  }
}
