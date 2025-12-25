import { Component, Injector, OnInit } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as _moment from 'moment';
@Component({
    selector: 'micro-finance-settings',
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class SettingsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  settingForm!: FormGroup;
  languageList = [
    { key: 'ar', nameEn: 'Arabic', nameAr: 'عربي' },
    { key: 'en', nameEn: 'English', nameAr: 'إنجليزية' },
  ];
  constructor(injector: Injector, private lookupService: ApplicationLookupsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.SETTING-PAGE.MESSAGES.';
  }
  accordionAxtiveIdx: number = 0;

  ngOnInit(): void {
    this.getAppLanguage();
    this.createSettingForm();
    this.getAllSettingData();
    this.getScreenPermissionOnStart();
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

  getAllSettingData() {
    this.lookupService
      .getAllSetting()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.populateSettingForm(data.result);
      });
  }

  createSettingForm() {
    this.settingForm = this.getFormBuilder.group({
      systemVariables: this.getFormBuilder.group({
        defaultLanguage: ['', [Validators.required]], // dropdown ar, en
        verifyMailUserName: ['', [Validators.required, CustomValidation.isEmail]], // string and text input
        enablePwVerifyCode: [false], // true and false switch button
        LDAP: [false], // true and false switch button
        verifyCodeMinuts: [null, [Validators.required]], // string and text input
      }),
      passwordSetting: this.getFormBuilder.group({
        userPwExpirationDays: [null, [Validators.required]], // string and text input
        userPwLength: [null, [Validators.required]], // string and text input
        noOfFaildPw: [null, [Validators.required]], // number and text input
        validateMacIp: [false, [Validators.required]], // string and text input
      }),
      loanSetting: this.getFormBuilder.group({
        fundMultiActivePerProducts: [false, [Validators.required]], // true and false switch button
        blackListMatchingRate: [null],
      }),
      emailConfig: this.getFormBuilder.group({
        verifyMailHost: [null, [Validators.required]], // string and text input
        verifyMailport: [null, [Validators.required]], // string and text input
        verifyMailPassword: [null, [Validators.required]], // string and text input
        verifyMailSmtpAuth: [false, [Validators.required]], // string and text input
        verifySmtpStarttlsEnable: [false, [Validators.required]], // booean and text input
      }),
      iscoreConfig: this.getFormBuilder.group({
        iscoreFilesPath: ['', [Validators.required]], // string and text input
        iscoreInqueryDays: [null, [Validators.required]], // number and text input
        iscorePw: ['', [Validators.required]], // number and text input
        iscorePwExpirationDays: [null, [Validators.required]], // number and text input
        iscorePwLastUpdateDate: ['', [Validators.required]], // number and text input
        iscorePwNotifyDays: ['', [Validators.required]], // number and text input
        iscorePwNotifyEmail1: ['', [Validators.required, CustomValidation.isEmail]], // number and text input
        iscorePwNotifyEmail2: ['', [Validators.required, CustomValidation.isEmail]], // number and text input
        iscorePwNotifyEmail3: ['', [Validators.required, CustomValidation.isEmail]], // number and text input
        iscoreUserName: ['', [Validators.required]], // string and text input
        iscoreRejctionScore:['', Validators.required]
      }),
      filesConfig: this.getFormBuilder.group({
        allowedFileFormat: ['', [Validators.required]],
        defaultDownloadPath: ['', [Validators.required]],
        exceptionPathOnServer: ['', [Validators.required]], // string and text input
        maxUploadFileSize: [null, [Validators.required]], // number and text input
        maxUploadImageFileSize: [null, [Validators.required]], // number and text input
        uploadFiles: [null, [Validators.required]], // string and text input
      }),
    });
  }

  populateSettingForm(data: any) {
    console.log(data);
    this.settingForm
      .get('systemVariables.defaultLanguage')
      .setValue(data.defaultLanguage);
    this.settingForm
      .get('systemVariables.verifyMailUserName')
      .setValue(data.verifyMailUserName);
    this.settingForm
      .get('systemVariables.enablePwVerifyCode')
      .setValue(data.enablePwVerifyCode === 'true' ? true : false);
    this.settingForm
      .get('systemVariables.LDAP')
      .setValue(data.LDAP === 'true' ? true : false);
    this.settingForm
      .get('systemVariables.verifyCodeMinuts')
      .setValue(+data.verifyCodeMinuts);
    // password setting section
    this.settingForm
      .get('passwordSetting.userPwExpirationDays')
      .setValue(data.userPwExpirationDays);
    this.settingForm.get('passwordSetting.userPwLength').setValue(+data.userPwLength);
    this.settingForm.get('passwordSetting.noOfFaildPw').setValue(data.noOfFaildPw);
    this.settingForm
      .get('passwordSetting.validateMacIp')
      .setValue(data.validateMacIp === 'true' ? true : false);
    // loan setting section
    this.settingForm
      .get('loanSetting.fundMultiActivePerProducts')
      .setValue(data.fundMultiActivePerProducts === 'true' ? true : false);
    this.settingForm
      .get('loanSetting.blackListMatchingRate')
      .setValue(data.blackListMatchingRate);

    // email config section
    this.settingForm.get('emailConfig.verifyMailHost').setValue(data.verifyMailHost);
    this.settingForm.get('emailConfig.verifyMailport').setValue(data.verifyMailport);
    this.settingForm
      .get('emailConfig.verifyMailPassword')
      .setValue(data.verifyMailPassword);
    this.settingForm
      .get('emailConfig.verifyMailSmtpAuth')
      .setValue(data.verifyMailSmtpAuth === 'true' ? true : false);
    this.settingForm
      .get('emailConfig.verifySmtpStarttlsEnable')
      .setValue(data.verifySmtpStarttlsEnable === 'true' ? true : false);
    // iscore config
    this.settingForm.get('iscoreConfig.iscoreFilesPath').setValue(data.iscoreFilesPath);
    this.settingForm
      .get('iscoreConfig.iscoreInqueryDays')
      .setValue(+data.iscoreInqueryDays);
    this.settingForm.get('iscoreConfig.iscorePw').setValue(data.iscorePw);
    this.settingForm
      .get('iscoreConfig.iscorePwExpirationDays')
      .setValue(+data.iscorePwExpirationDays);
    this.settingForm
      .get('iscoreConfig.iscorePwLastUpdateDate')
      .setValue(_moment(data.iscorePwLastUpdateDate).toDate());
    this.settingForm
      .get('iscoreConfig.iscorePwNotifyDays')
      .setValue(+data.iscorePwNotifyDays);
    this.settingForm
      .get('iscoreConfig.iscorePwNotifyEmail1')
      .setValue(data.iscorePwNotifyEmail1);
    this.settingForm
      .get('iscoreConfig.iscorePwNotifyEmail2')
      .setValue(data.iscorePwNotifyEmail2);
    this.settingForm
      .get('iscoreConfig.iscorePwNotifyEmail3')
      .setValue(data.iscorePwNotifyEmail3);
    this.settingForm.get('iscoreConfig.iscoreUserName').setValue(data.iscoreUserName);
    this.settingForm.get('iscoreConfig.iscoreRejctionScore').setValue(data.iscoreRejctionScore);
    // file config section
    this.settingForm
      .get('filesConfig.allowedFileFormat')
      .setValue(data.allowedFileFormat);
    this.settingForm
      .get('filesConfig.defaultDownloadPath')
      .setValue(data.defaultDownloadPath);
    this.settingForm
      .get('filesConfig.exceptionPathOnServer')
      .setValue(data.exceptionPathOnServer);
    this.settingForm
      .get('filesConfig.maxUploadFileSize')
      .setValue(data.maxUploadFileSize);
    this.settingForm
      .get('filesConfig.maxUploadImageFileSize')
      .setValue(data.maxUploadImageFileSize);
    this.settingForm.get('filesConfig.uploadFiles').setValue(data.uploadFiles);
    this.settingForm.updateValueAndValidity();
  }

  update() {
    if (this.settingForm.get('systemVariables').invalid) {
      this.accordionAxtiveIdx = 0;
      this.getAlertToaster().showToastWarn('', 'Plese fill required fields');
      this.settingForm.get('systemVariables').markAllAsTouched();
    } else if (this.settingForm.get('passwordSetting').invalid) {
      this.accordionAxtiveIdx = 0;
      this.getAlertToaster().showToastWarn('', 'Plese fill required fields');
      this.settingForm.get('passwordSetting').markAllAsTouched();
    } else if (this.settingForm.get('loanSetting').invalid) {
      this.accordionAxtiveIdx = 0;
      this.getAlertToaster().showToastWarn('', 'Plese fill required fields');
      this.settingForm.get('loanSetting').markAllAsTouched();
    } else if (this.settingForm.get('emailConfig').invalid) {
      this.accordionAxtiveIdx = 0;
      this.getAlertToaster().showToastWarn('', 'Plese fill required fields');
      this.settingForm.get('emailConfig').markAllAsTouched();
    } else if (this.settingForm.get('iscoreConfig').invalid) {
      this.accordionAxtiveIdx = 0;
      this.getAlertToaster().showToastWarn('', 'Plese fill required fields');
      this.settingForm.get('iscoreConfig').markAllAsTouched();
    } else if (this.settingForm.get('filesConfig').invalid) {
      this.accordionAxtiveIdx = 0;
      this.getAlertToaster().showToastWarn('', 'Plese fill required fields');
      this.settingForm.get('filesConfig').markAllAsTouched();
    } else {
      const {
        systemVariables,
        passwordSetting,
        loanSetting,
        emailConfig,
        iscoreConfig,
        filesConfig,
      } = this.settingForm.getRawValue();

      this.lookupService
        .updateSettingValues({
          ...systemVariables,
          ...loanSetting,
          ...passwordSetting,
          ...emailConfig,
          ...iscoreConfig,
          ...filesConfig,
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data) {
            if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
              const appSettings = ApplicationSettingsService.appSettings;
              const maxUploadFileSize = this.settingForm
                .get('filesConfig.maxUploadFileSize')
                .getRawValue();
              appSettings.maxUploadFileSize = maxUploadFileSize;

              this.getRouter().navigate(['/dashboard']);
            }
          }
        });
    }
  }

  onActiveIndexChange(e: any) {
    this.accordionAxtiveIdx = e;
  }
}
