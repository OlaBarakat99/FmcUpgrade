import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';

@Component({
    selector: 'micro-finance-upload-component',
    templateUrl: './upload.component.html',
    styleUrls: ['./upload.component.scss'],
    standalone: false
})
export class UploadComponent implements OnInit {
  @Input() formArrayName: string = 'documents';
  @Input() parentForm!: FormGroup;
  @Input() messageTranslationPrefix: string = '';
  @Input() maxArrayLength: number = 10;
  @Input() fixedArrayLength!: number;
  @Output() fileUpload = new EventEmitter<{ event: Event, index: number }>();

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    if (!this.parentForm.get(this.formArrayName)) {
      this.parentForm.setControl(this.formArrayName, this.fb.array([]));
    }
    this.initializeFormArray();
  }

  get formArray(): FormArray {
    return this.parentForm.get(this.formArrayName) as FormArray;
  }
  initializeFormArray() {
    if (this.fixedArrayLength) {
      for (let i = this.formArray.length; i < this.fixedArrayLength; i++) {
        this.addDataArrayItem();
      }
    }
  }

  addDataArrayItem() {
    const item = this.fb.group({
      notes: [null, Validators.required],
      fileContentType: [null],
      fileName: [null],
      fileContent: [null],
    });
    this.formArray.push(item);
  }

  removeDataArrayItem(index: number) {
    this.formArray.removeAt(index);
  }

  clearDataArrayItem() {
    this.formArray.clear();
  }

  async onUploadFile(event: any, index: number) {
    // this.fileUpload.emit({ event, index });
      if(!event.target) return;
      const file = event.target?.files[0];
      const control = this.formArray.at(index);
      let filebase64 = await ImageUtil.convertBlobToBase64(file);
      control.patchValue({ fileContentType: file.type,fileName:file.name, fileContent:filebase64,});
  }
}
