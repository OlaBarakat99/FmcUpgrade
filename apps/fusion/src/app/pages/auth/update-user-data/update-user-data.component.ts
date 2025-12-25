import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UpdateUserDataService } from '@microSharedLib/services/update-user-data.service';
import { UpdateUserDataModel } from '@microSharedLib/core/models/interfaace/Entity/updateUserData.interface';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as genPass from 'secure-random-password';
import { error } from 'console';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
@Component({
    selector: 'micro-finance-update-pw',
    templateUrl: './update-user-data.component.html',
    styleUrls: ['./update-user-data.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class UpdateUserDataComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  updateUserDataForm!: FormGroup;
  usersList = [];
  branchesList = [];

  constructor(injector: Injector, private updateUserDataService: UpdateUserDataService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.UPDATEUSERDATA-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.createUpdateUserDataForm();
    this.getAllBranchesList();

    let screenName = this.getActivatedRoute().snapshot.data['screenName'];
    let data = await this.getMenuService.getModuleScreenPermission;
    this.getpermissionService().addPermission(data.screenRoles[screenName]);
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

  createUpdateUserDataForm() {
    this.updateUserDataForm = this.getFormBuilder.group({
      userId: [{ value: '', disabled: true }, [Validators.required]],
      usrno: [{ value: '', disabled: true }, [Validators.required]],
      userName: ['', [Validators.required]],
      pw: ['', [Validators.required]],
      brCode: [''],
    });
  }

  getAllBranchesList() {
    this.updateUserDataService
      .getAllBranches()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchesList = data.result;
      });
  }

  onBranceChange(event: any) {
    this.usersList = [];
    let brCode = event.value;
    this.updateUserDataService
      .getAllUsers(brCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.updateUserDataForm.get('usrno').enable();
        this.usersList = data.result;
      });
  }

  onUserChange(event: any) {
    const userSelected: any = this.usersList.find((x: any) => {
      return x.usrno == event.value;
    });
    this.updateUserDataForm.get('userId')?.setValue(userSelected.userid);
    this.updateUserDataForm.get('userName')?.setValue(userSelected.userid);
  }

  randomPassword() {
    let passwords = genPass.randomString({ length: 6 });
    this.updateUserDataForm.get('pw')?.setValue(passwords);
  }

  save() {
    let updateUserDataObject = this.updateUserDataForm.getRawValue();
    delete updateUserDataObject.brCode;
    this.updateUserDataService
      .updateUserData(updateUserDataObject)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data?.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.createUpdateUserDataForm();
        }
      });
  }
}
