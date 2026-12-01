'use strict';

// Adds a fork release to the VEX document: node scripts/vex/add-release.js 1.3.N-onto
// Run by release.Jenkinsfile before `grunt package`, which ships the updated document.

var fs = require('fs');
var path = require('path');
var releaseVex = require('../../lib/vex/release-vex');

var version = process.argv[2];
if (!/^1\.3\.\d+-onto$/.test(version || '')) {
  console.error('Usage: node scripts/vex/add-release.js 1.3.N-onto');
  process.exit(1);
}

var file = path.join(__dirname, '../..', releaseVex.VEX_FILE);
// Whole seconds, like the timestamps the document was written with.
var timestamp = new Date().toISOString().replace(/\.\d+Z$/, 'Z');

try {
  var vex = JSON.parse(fs.readFileSync(file, 'utf8'));
  var updated = releaseVex.addRelease(vex, version, timestamp);
  // The same layout as the hand-written document, so that the release diff shows only the change.
  fs.writeFileSync(file, JSON.stringify(updated, null, 2) + '\n');
  console.log('Added ' + version + ' to ' + releaseVex.VEX_FILE + ', version ' + updated.version);
} catch (e) {
  console.error('ERROR: could not add ' + version + ' to ' + releaseVex.VEX_FILE + ':', e.message);
  process.exit(1);
}
