import * as assert from 'assert';
import { createListResponse } from '../src/common/utils/response-utils';

export function testCreateListResponse() {
  const items = [{ id: '1' }, { id: '2' }];
  const result = createListResponse(items, { page: 1, limit: 10 });

  assert.deepStrictEqual(result, {
    items,
    meta: {
      total: 2,
      page: 1,
      limit: 10,
      totalPages: undefined,
    },
  });
}

export function testCreateListResponseWithoutMeta() {
  const items = [{ id: 'a' }];
  const result = createListResponse(items);

  assert.deepStrictEqual(result, {
    items,
    meta: {
      total: 1,
      page: undefined,
      limit: undefined,
      totalPages: undefined,
    },
  });
}

if (require.main === module) {
  testCreateListResponse();
  testCreateListResponseWithoutMeta();
  console.log('Response utils tests passed');
}
