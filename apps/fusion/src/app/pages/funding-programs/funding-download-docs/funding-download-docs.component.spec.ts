import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FundingDownloadDocsComponent } from './funding-download-docs.component';

describe('FundingDownloadDocsComponent', () => {
  let component: FundingDownloadDocsComponent;
  let fixture: ComponentFixture<FundingDownloadDocsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FundingDownloadDocsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FundingDownloadDocsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
