import fs from 'fs';

// Read the swagger file
const swaggerPath = './swagger.json';
const swagger = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'));

let fixCount = 0;
const issues = [];

// Function to fix empty response objects
function fixResponses(paths) {
  for (const [path, pathItem] of Object.entries(paths)) {
    const methods = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];
    
    for (const method of methods) {
      if (pathItem[method] && pathItem[method].responses) {
        for (const [statusCode, response] of Object.entries(pathItem[method].responses)) {
          // Check if response is empty or missing description
          if (!response.description && !response.$ref && !response.content) {
            const issue = `${method.toUpperCase()} ${path} - Response ${statusCode}`;
            issues.push(issue);
            
            // Add a default description
            response.description = `${statusCode} response`;
            fixCount++;
            
            console.log(`Fixed: ${issue}`);
          }
        }
      }
    }
  }
}

console.log('Scanning swagger.json for invalid response definitions...\n');

if (swagger.paths) {
  fixResponses(swagger.paths);
}

console.log(`\n=== Summary ===`);
console.log(`Total issues found and fixed: ${fixCount}`);

if (fixCount > 0) {
  // Write the fixed swagger file
  fs.writeFileSync(swaggerPath, JSON.stringify(swagger, null, 2), 'utf8');
  console.log(`\n✅ Fixed swagger.json has been saved!`);
  console.log('\nYou can now run: npm start');
} else {
  console.log('\n✅ No issues found. Swagger file is valid!');
}
