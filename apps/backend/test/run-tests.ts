import { testCreateListResponse, testCreateListResponseWithoutMeta } from './response-utils.test';

function runAllTests() {
  testCreateListResponse();
  testCreateListResponseWithoutMeta();
  console.log('All tests passed');
}

runAllTests();
