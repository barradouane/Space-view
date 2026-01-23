import { TestBed } from '@angular/core/testing';

import { ApiSpaceImagesService } from './api-space-images.service';

describe('ApiSpaceImagesService', () => {
  let service: ApiSpaceImagesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApiSpaceImagesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
