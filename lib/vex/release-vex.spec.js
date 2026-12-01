/* global describe: false, it: false, expect: false */

'use strict';

describe('release-vex', function() {
  var releaseVex = require('./release-vex');

  function product(name, version) {
    return {'@id': 'pkg:npm/' + name + '@' + version};
  }

  function vexDocument() {
    return {
      version: 3,
      timestamp: '2026-11-19T00:00:00Z',
      statements: [
        {
          vulnerability: {name: 'CVE-1'},
          products: [
            product('%40ontotext/angular', '1.3.21-onto'),
            product('angular', '1.3.21-onto')
          ],
          status: 'fixed'
        },
        {
          vulnerability: {name: 'CVE-2'},
          products: [
            product('%40ontotext/angular-sanitize', '1.3.21-onto'),
            product('angular-sanitize', '1.3.21-onto')
          ],
          status: 'not_affected'
        },
        {
          vulnerability: {name: 'CVE-3'},
          products: [product('%40ontotext/angular', '1.3.21-onto')],
          status: 'affected'
        }
      ]
    };
  }

  function ids(statement) {
    return statement.products.map(function(p) { return p['@id']; });
  }

  describe('addRelease', function() {
    it('should add the version for each package of the fixed and not_affected statements',
        function() {
      var vex = releaseVex.addRelease(vexDocument(), '1.3.22-onto', '2026-12-01T10:00:00Z');

      expect(ids(vex.statements[0])).toEqual([
        'pkg:npm/%40ontotext/angular@1.3.21-onto', 'pkg:npm/angular@1.3.21-onto',
        'pkg:npm/%40ontotext/angular@1.3.22-onto', 'pkg:npm/angular@1.3.22-onto'
      ]);
      expect(ids(vex.statements[1])).toEqual([
        'pkg:npm/%40ontotext/angular-sanitize@1.3.21-onto', 'pkg:npm/angular-sanitize@1.3.21-onto',
        'pkg:npm/%40ontotext/angular-sanitize@1.3.22-onto', 'pkg:npm/angular-sanitize@1.3.22-onto'
      ]);
    });

    it('should leave the products of other statements alone', function() {
      var vex = releaseVex.addRelease(vexDocument(), '1.3.22-onto', '2026-12-01T10:00:00Z');

      expect(ids(vex.statements[2])).toEqual(['pkg:npm/%40ontotext/angular@1.3.21-onto']);
    });

    it('should bump the document version and set the timestamp', function() {
      var vex = releaseVex.addRelease(vexDocument(), '1.3.22-onto', '2026-12-01T10:00:00Z');

      expect(vex.version).toBe(4);
      expect(vex.timestamp).toBe('2026-12-01T10:00:00Z');
    });

    it('should not change the document passed in', function() {
      var original = vexDocument();

      releaseVex.addRelease(original, '1.3.22-onto', '2026-12-01T10:00:00Z');

      expect(original).toEqual(vexDocument());
    });

    it('should keep a statement that already names the version, as one added with a fix',
        function() {
      var original = vexDocument();
      original.statements[1].products = [product('angular-sanitize', '1.3.22-onto')];

      var vex = releaseVex.addRelease(original, '1.3.22-onto', '2026-12-01T10:00:00Z');

      expect(ids(vex.statements[1])).toEqual(['pkg:npm/angular-sanitize@1.3.22-onto']);
      expect(vex.version).toBe(4);
    });

    it('should fail when the document already lists the version', function() {
      var vex = releaseVex.addRelease(vexDocument(), '1.3.22-onto', '2026-12-01T10:00:00Z');

      expect(function() {
        releaseVex.addRelease(vex, '1.3.22-onto', '2026-12-02T10:00:00Z');
      }).toThrow('The VEX document already lists 1.3.22-onto');
    });

    it('should fail when the document has no fixed or not_affected statement',
        function() {
      var vex = vexDocument();
      vex.statements = [vex.statements[2]];

      expect(function() {
        releaseVex.addRelease(vex, '1.3.22-onto', '2026-12-01T10:00:00Z');
      }).toThrow('The VEX document has no fixed or not_affected statement');
    });
  });
});
