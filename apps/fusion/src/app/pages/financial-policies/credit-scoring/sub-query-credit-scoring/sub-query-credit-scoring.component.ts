import {
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChange,
  SimpleChanges,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Observable, Subject, Subscription, map, switchMap, tap } from 'rxjs';
@Component({
    selector: 'sub-query-credit-scoring',
    templateUrl: './sub-query-credit-scoring.component.html',
    styleUrls: ['./sub-query-credit-scoring.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true, arrayName: 'subscriptions' })
export class SubQueryCreditScoringComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'UPDATE' | 'VIEW' = 'UPDATE';
  userSession!: LoginResponseModel;
  fieldIdList: any;
  subscriptions: Subscription[] = [];
  @Input() formGroup!: FormGroup;
  @Input() data!: any;
  @Input() tabsList!: any[];
  andOrOptions: any[];
  @Input() inputTabId!: any;

  constructor(injector: Injector, private financeService: FinancialPoliciesService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CREDIT-SCORING-PAGE.MESSAGES.';
    this.andOrOptions = [
      { label: 'And', value: 'AND' },
      { label: 'Or', value: 'OR' },
    ];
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

  ngOnInit(): void {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this._registerSubscriptions();
  }

  tabChange$$: Subject<void> = new Subject<void>();
  tabChange$: Observable<void> = this.tabChange$$.asObservable();

  fieldChange$$: Subject<void> = new Subject<void>();
  fieldChange$: Observable<void> = this.fieldChange$$.asObservable();

  operatorChange$$: Subject<void> = new Subject<void>();
  operatorChange$: Observable<void> = this.operatorChange$$.asObservable();

  markTabAsDirty(): void {
    this.tabChange$$.next();
    this.formGroup.get('tabId').markAsDirty();
  }

  markFieldAsDirty(): void {
    this.fieldChange$$.next();
    this.formGroup.get('fieldId').markAsDirty();
  }

  markOperatorAsDirty(): void {
    this.operatorChange$$.next();
    this.formGroup.get('operatorId').markAsDirty();
  }

  params$: Observable<unknown> = inject(ActivatedRoute).params.pipe(
    map((params) => ({
      prodType: params['prodType'],
      loanType: params['loanType'],
    }))
  );

  data$: Observable<any> = this.params$.pipe(
    switchMap(({ prodType, loanType }) =>
      this.financeService.getCriteriaSetup(prodType, loanType)
    ),
    tap((response: any) => {
      this.formGroup.patchValue(response.result);
      this.populate(response.result?.data);
    })
  );

  onTabChange(): void {
    const tabId = this.formGroup.get('tabId').value;
    if (tabId) {
      this.financeService.getAllScoringFields(tabId).subscribe((response: any) => {
        this.formGroup.get('fields').setValue(response.result);
        this.onFieldChange();
        this.onOperatorChange();
      });
    }
  }

  onFieldChange(): void {
    const fieldId = this.formGroup.getRawValue().fieldId;
    const fields = this.formGroup.get('fields').value;
    if (fields) {
      const availableOperators = fields
        .filter((field: any) => field.fieldId == fieldId)
        .map((field: any) => field.operator)
        .flat();

      const dataTypes = fields
        .filter((field: any) => field.fieldId == fieldId)
        .map((field: any) => field.dataType)
        .flat();

      if (dataTypes.flat().includes('LIST')) {
        this.financeService
          .getAllScoringFiledsListData(fieldId)
          .subscribe((response: any) => {
            this.formGroup.get('list').setValue(response.result);
            this.formGroup.get('isList').setValue(true);
          });
      } else {
        this.formGroup.get('list').setValue([]);
        this.formGroup.get('isList').setValue(false);
      }

      this.formGroup.get('operators').setValue(availableOperators);
    }
  }

  onOperatorChange(): void {
    const operatorId = this.formGroup.getRawValue().operatorId;
    const operators = this.formGroup.get('operators').value;
    const selectedOperator = operators.filter(
      (operator: any) => operator.opratorId == operatorId
    )[0];
    if (selectedOperator?.inputValue == 2) {
      this.formGroup.get('twoInput').setValue(true);
    } else {
      this.formGroup.get('twoInput').setValue(false);
    }
  }

  private _registerSubscriptions(): void {
    this.subscriptions = this.subscriptions.concat([
      this.tabChange$.subscribe(this.onTabChange.bind(this)),
      this.fieldChange$.subscribe(this.onFieldChange.bind(this)),
      this.operatorChange$.subscribe(this.onOperatorChange.bind(this)),
    ]);
  }

  ngOnChanges(changes: SimpleChange): void {
    if (changes['data']?.currentValue) {
      this.populate(changes['data']?.currentValue);
    }
  }

  populate(data: any[] = []): void {
    if (data) {
      this.formGroup.patchValue({ ...data, tabId: this.inputTabId });
    }
    this.onTabChange();
  }
}
