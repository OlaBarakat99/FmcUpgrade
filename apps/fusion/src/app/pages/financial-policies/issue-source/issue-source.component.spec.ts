import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IssueSourceComponent } from './issue-source.component';

describe('IssueSourceComponent', () => {
  let component: IssueSourceComponent;
  let fixture: ComponentFixture<IssueSourceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [IssueSourceComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IssueSourceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
