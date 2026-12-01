'use strict';

// The OpenVEX document of the fork. The release job adds each released version to it, and
// `grunt package` ships it in the @ontotext/angular package.
var VEX_FILE = 'vex/ontotext-angular-1.3.x.openvex.json';

// A finding fixed or not affected in an earlier fork release stays so in later ones. Other
// statuses are assessed per release.
var CARRIED_STATUSES = ['fixed', 'not_affected'];

// Each package keeps its purls with and without the @ontotext scope, because scanners identify
// the fork by both.
function missingIds(statement, version) {
  var ids = statement.products.map(function(product) { return product['@id']; });
  var missing = [];
  ids.forEach(function(id) {
    var versionId = id.replace(/@[^@]*$/, '') + '@' + version;
    if (ids.indexOf(versionId) === -1 && missing.indexOf(versionId) === -1) {
      missing.push(versionId);
    }
  });
  return missing;
}

// Returns a copy, so that a failure leaves the caller's document as it was.
function addRelease(vex, version, timestamp) {
  var updated = JSON.parse(JSON.stringify(vex));
  var statements = updated.statements.filter(function(statement) {
    return CARRIED_STATUSES.indexOf(statement.status) !== -1;
  });
  if (!statements.length) {
    throw new Error('The VEX document has no fixed or not_affected statement');
  }

  var added = 0;
  statements.forEach(function(statement) {
    missingIds(statement, version).forEach(function(id) {
      statement.products.push({'@id': id});
      added++;
    });
  });
  // A release that is already listed was added by hand or by an earlier run: stop rather than
  // bump the document version for no change.
  if (!added) {
    throw new Error('The VEX document already lists ' + version);
  }

  updated.version = vex.version + 1;
  updated.timestamp = timestamp;
  return updated;
}

module.exports = {
  VEX_FILE: VEX_FILE,
  addRelease: addRelease
};
