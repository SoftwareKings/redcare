#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

const services = [
  'services/search-service',
  'services/scoring-service', 
  'services/api-gateway'
];

const webApp = 'web';

console.log('🧪 Running comprehensive test suite...\n');

// Function to run tests for a service
function runServiceTests(servicePath) {
  console.log(`\n📦 Testing ${servicePath}...`);
  try {
    const result = execSync(`cd ${servicePath} && npm run test:coverage`, { 
      stdio: 'pipe',
      encoding: 'utf8'
    });
    console.log(`✅ ${servicePath} tests passed`);
    return true;
  } catch (error) {
    console.error(`❌ ${servicePath} tests failed:`);
    console.error(error.stdout || error.message);
    return false;
  }
}

// Function to run web app tests
function runWebTests() {
  console.log(`\n🌐 Testing ${webApp}...`);
  try {
    const result = execSync(`cd ${webApp} && npm run test:coverage`, { 
      stdio: 'pipe',
      encoding: 'utf8'
    });
    console.log(`✅ ${webApp} tests passed`);
    return true;
  } catch (error) {
    console.error(`❌ ${webApp} tests failed:`);
    console.error(error.stdout || error.message);
    return false;
  }
}

// Main test execution
async function runAllTests() {
  const results = [];
  
  // Test all services
  for (const service of services) {
    const passed = runServiceTests(service);
    results.push({ name: service, passed });
  }
  
  // Test web app
  const webPassed = runWebTests();
  results.push({ name: webApp, passed: webPassed });
  
  // Summary
  console.log('\n📊 Test Summary:');
  console.log('================');
  
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  
  results.forEach(result => {
    const status = result.passed ? '✅' : '❌';
    console.log(`${status} ${result.name}`);
  });
  
  console.log(`\n🎯 Overall: ${passed}/${total} test suites passed`);
  
  if (passed === total) {
    console.log('🎉 All tests passed! Coverage should be 80%+ across all modules.');
    process.exit(0);
  } else {
    console.log('💥 Some tests failed. Please check the output above.');
    process.exit(1);
  }
}

runAllTests().catch(error => {
  console.error('💥 Test runner failed:', error);
  process.exit(1);
});