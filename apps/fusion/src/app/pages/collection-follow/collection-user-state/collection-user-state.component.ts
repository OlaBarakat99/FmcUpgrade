import {
  Component,
  ElementRef,
  Injector,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CollectionService } from '@microSharedLib/services/collection.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-collection-user-state',
    templateUrl: './collection-user-state.component.html',
    styleUrls: ['./collection-user-state.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CollectionUserStateComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  collectionUserStateForm!: FormGroup;
  userSession!: LoginResponseModel;
  collectionStates: any;
  collectionUsers: any;

  constructor(injector: Injector, private collectionService: CollectionService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.COLLECTION-USER-STATE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAllLookups();
    this.createForm();
    await this.getScreenPermissionOnStart();
  }

  getAllLookups() {
    //get all states
    this.collectionService
      .getAllCollectionStates()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.collectionStates = data.result;
      });
    //get all states

    //get all users
    this.getAllUsers();
    //get all users
  }
  
  getAllUsers() {
    this.collectionService
      .getAllCollectionUsers()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.collectionUsers = data.result.map((ele) => {
          return {
            ...ele,
            selected: 'N',
          };
        });
      });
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

  createForm() {
    this.collectionUserStateForm = this.getFormBuilder.group({
      stateCode: [null, [Validators.required]],
      regionCode: [null, [Validators.required]],
      users: [[]],
    });
  }

  onStateSelected(event) {
    if (event) {
      this.collectionUserStateForm
        .get('regionCode')
        .setValue(this.collectionStates.find((x) => x.stateId == event.value)?.regionId);
      this.getAllUsersByState({
        regionCode: this.collectionUserStateForm.get('regionCode').value,
        stateCode: this.collectionUserStateForm.get('stateCode').value,
      });
    } else {
      this.collectionUserStateForm.get('regionCode').setValue(null);
    }
  }

  getAllUsersByState(data: any) {
    // this.getAllUsers();
    this.collectionService
      .getCollectionUsersByState(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        const newUsers = data.result?.users?.map((element) => {
          return element.usrNo;
        });
        console.log(newUsers);
        if (newUsers) {
          this.collectionUsers.forEach((elem) => {
            if (newUsers.includes(elem.usrno)) {
              elem.selected = 'Y';
            } else {
              elem.selected = 'N';
            }
          });
        } else {
          this.collectionUsers.forEach((elem) => {
            elem.selected = 'N';
          });
        }
      });
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.collectionUserStateForm.invalid) {
      this.collectionUserStateForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const collectionUserStateData = {
        stateCode: this.collectionUserStateForm.get('stateCode').value,
        regionCode: this.collectionUserStateForm.get('regionCode').value,
        users: this.collectionUsers
          .filter((x) => x.selected == 'Y')
          .map((z) => {
            return {
              usrNo: z.usrno,
              nameAr: z.nameAr,
              nameEn: z.nameEn,
            };
          }),
      };
      this.collectionService
        .createCollectionUserState(collectionUserStateData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          }
        });
    }
  }
}
