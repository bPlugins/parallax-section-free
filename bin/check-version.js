/**
 * Release preflight: the version must agree everywhere Freemius / WordPress read it.
 *
 *   plugin.php   " * Version: x.y.z"             ← Freemius takes the release version from here
 *   plugin.php   define( 'PSB_VERSION', … 'x.y.z' )  ← asset cache-busting
 *   readme.txt   "Stable tag: x.y.z"             ← wordpress.org
 *   readme.txt   "= x.y.z" changelog entry       ← so every release is documented
 *
 * Exits non-zero with a list of mismatches, so `npm run deploy` stops before
 * building / uploading a zip Freemius would reject as a duplicate or mislabel.
 *
 * Usage: npm run check-version
 */
const fs = require( 'fs' );
const path = require( 'path' );

const root = path.join( __dirname, '..' );
const read = ( f ) => fs.readFileSync( path.join( root, f ), 'utf8' );

const plugin = read( 'plugin.php' );
const readme = read( 'readme.txt' );

const header = ( plugin.match( /^\s*\*\s*Version:\s*([\d.]+)/m ) || [] )[ 1 ];
const constant = ( plugin.match( /define\(\s*'PSB_VERSION'[^;]*'([\d.]+)'\s*\)/ ) || [] )[ 1 ];
const stable = ( readme.match( /^Stable tag:\s*([\d.]+)/m ) || [] )[ 1 ];

const problems = [];
if ( ! header ) {
	problems.push( 'plugin.php has no "Version:" header.' );
}
if ( constant !== header ) {
	problems.push( `PSB_VERSION fallback is ${ constant || 'missing' }, plugin header is ${ header }.` );
}
if ( stable !== header ) {
	problems.push( `readme.txt Stable tag is ${ stable || 'missing' }, plugin header is ${ header }.` );
}
if ( header && ! new RegExp( `^=\\s*${ header.replace( /\./g, '\\.' ) }\\b`, 'm' ).test( readme ) ) {
	problems.push( `readme.txt has no "= ${ header } =" changelog entry.` );
}

if ( problems.length ) {
	// eslint-disable-next-line no-console
	console.error( '\n✖ Version check failed:\n  - ' + problems.join( '\n  - ' ) + '\n' );
	process.exit( 1 );
}

// eslint-disable-next-line no-console
console.log( `✓ Version ${ header } is consistent (plugin header, PSB_VERSION, Stable tag, changelog).` );
