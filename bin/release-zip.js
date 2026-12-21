/**
 * One command for a release zip: every check, a clean build, then the zip.
 * (Same flow as Alert Box Block's bin/release-zip.js.)
 *
 *   1. Version check     plugin.php / readme.txt / package.json agree (bin/check-version.js)
 *   2. JS lint           eslint src
 *   3. PHP syntax        php -l on every shipped PHP file
 *   4. Clean build       build/ is deleted, then wp-scripts build
 *   5. Build check       required files present, no remote @import in CSS,
 *                        no images loaded from a bPlugins server (public/images),
 *                        no Pro-lock CSS, admin notices not hidden, every string
 *                        has the text domain, no isPremium branches
 *   6. Zip               bin/plugin-zip.js --out zip: secrets, Pro / licence code,
 *                        remote assets and ABSPATH audit, then <root>/zip/parallax-section.zip
 *
 * Stops at the first failure, so a zip in zip/ always passed every step.
 *
 * PHP: uses $PHP_BIN, else `php` on PATH, else the newest PHP from Local
 * (Local by Flywheel). Without any PHP the syntax step is skipped with a warning.
 *
 * Usage: npm run zip
 */
const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );
const { spawnSync } = require( 'child_process' );

const ROOT = path.join( __dirname, '..' );
const SLUG = 'parallax-section';
const OUT_DIR = 'zip';

/* eslint-disable no-console */
const step = ( n, title ) => console.log( `\n── ${ n }/6  ${ title } ${ '─'.repeat( Math.max( 0, 50 - title.length ) ) }` );
const fail = ( msg ) => {
	console.error( `\n✖ ${ msg }\n✖ No zip was made.\n` );
	process.exit( 1 );
};
const run = ( cmd, args, label ) => {
	// npx is a .cmd on Windows and needs a shell; node itself must not get one
	// (its path, C:\Program Files\..., would split at the space).
	const useShell = 'win32' === process.platform && 'npx' === cmd;
	const r = useShell
		? spawnSync( [ cmd, ...args ].join( ' ' ), { cwd: ROOT, stdio: 'inherit', shell: true } )
		: spawnSync( cmd, args, { cwd: ROOT, stdio: 'inherit' } );
	if ( 0 !== r.status ) {
		fail( `${ label } failed.` );
	}
};

// A failed run must not leave the last zip behind looking like a fresh one.
fs.rmSync( path.join( ROOT, OUT_DIR, `${ SLUG }.zip` ), { force: true } );

// ── 1. Version ──────────────────────────────────────────────────────────────
step( 1, 'Version check' );
run( process.execPath, [ path.join( __dirname, 'check-version.js' ) ], 'Version check' );

// ── 2. JS lint ──────────────────────────────────────────────────────────────
step( 2, 'JS lint' );
run( 'npx', [ 'eslint', 'src' ], 'ESLint' );
console.log( '✓ ESLint passed.' );

// ── 3. PHP syntax ───────────────────────────────────────────────────────────
step( 3, 'PHP syntax' );
const findPhp = () => {
	const ok = ( bin ) => bin && 0 === spawnSync( bin, [ '-v' ], { stdio: 'ignore' } ).status;
	if ( ok( process.env.PHP_BIN ) ) {
		return process.env.PHP_BIN;
	}
	if ( ok( 'php' ) ) {
		return 'php';
	}
	const local = path.join( os.homedir(), 'AppData', 'Roaming', 'Local', 'lightning-services' );
	if ( fs.existsSync( local ) ) {
		const found = fs.readdirSync( local )
			.filter( ( d ) => /^php-\d/.test( d ) )
			.sort( ( a, b ) => b.localeCompare( a, undefined, { numeric: true } ) )
			.map( ( d ) => path.join( local, d, 'bin', 'win64', 'php.exe' ) )
			.find( ok );
		if ( found ) {
			return found;
		}
	}
	return null;
};
const php = findPhp();
if ( ! php ) {
	console.warn( '⚠ No PHP found (set PHP_BIN to a php executable). PHP syntax check skipped.' );
} else {
	const SKIP_DIRS = new Set( [ 'node_modules', 'build', 'old-tag', 'bundled', 'manual-deployment', 'video', 'workflow', 'pcp-report', OUT_DIR ] );
	const files = [];
	const walk = ( dir, isRoot ) => {
		for ( const e of fs.readdirSync( dir, { withFileTypes: true } ) ) {
			if ( e.name.startsWith( '.' ) || ( isRoot && SKIP_DIRS.has( e.name ) ) ) {
				continue;
			}
			const p = path.join( dir, e.name );
			if ( e.isDirectory() ) {
				walk( p, false );
			} else if ( e.name.endsWith( '.php' ) ) {
				files.push( p );
			}
		}
	};
	walk( ROOT, true );
	const bad = [];
	for ( const f of files ) {
		const r = spawnSync( php, [ '-l', f ], { encoding: 'utf8' } );
		if ( 0 !== r.status ) {
			bad.push( `${ path.relative( ROOT, f ) }\n    ${ ( r.stdout + r.stderr ).trim().split( '\n' )[ 0 ] }` );
		}
	}
	if ( bad.length ) {
		fail( `PHP syntax errors:\n  - ${ bad.join( '\n  - ' ) }` );
	}
	const ver = spawnSync( php, [ '-r', 'echo PHP_VERSION;' ], { encoding: 'utf8' } ).stdout;
	console.log( `✓ ${ files.length } PHP files OK (PHP ${ ver }).` );
}

// ── 4. Clean build ──────────────────────────────────────────────────────────
step( 4, 'Clean build' );
// The dashboard's Pricing / Feature Comparison data ships with the plugin (no request to api.bplugins.com).
run( process.execPath, [ path.join( __dirname, 'product-data.js' ) ], 'Product data' );
fs.rmSync( path.join( ROOT, 'build' ), { recursive: true, force: true } );
// Same as `npm run build`: this build needs the larger heap.
run( process.execPath, [
	'--max-old-space-size=12288',
	path.join( ROOT, 'node_modules', '@wordpress', 'scripts', 'bin', 'wp-scripts.js' ),
	'build',
	'--webpack-copy-php',
], 'Build' );

// ── 5. Build check ──────────────────────────────────────────────────────────
step( 5, 'Build check' );
const BUILD = path.join( ROOT, 'build' );
const required = [
	'block.json', 'render.php', 'index.js', 'index.asset.php', 'index.css',
	'view.js', 'view.css', 'admin-dashboard.js', 'admin-promo.js', 'admin-post.js',
	'blocks/parallax-layers/block.json', 'blocks/parallax-layers/render.php',
	'blocks/parallax-layers/index.js', 'blocks/parallax-layers/view.js',
];
const missing = required.filter( ( f ) => ! fs.existsSync( path.join( BUILD, f ) ) );
if ( missing.length ) {
	fail( `Build is missing: ${ missing.join( ', ' ) }` );
}
const problems = [];
for ( const e of fs.readdirSync( BUILD, { withFileTypes: true, recursive: true } ) ) {
	if ( ! e.isFile() ) {
		continue;
	}
	const p = path.join( e.parentPath || e.path, e.name );
	const rel = path.relative( BUILD, p ).split( path.sep ).join( '/' );
	const isJs = e.name.endsWith( '.js' );
	const isCss = e.name.endsWith( '.css' );
	if ( ! isJs && ! isCss ) {
		continue;
	}
	const text = fs.readFileSync( p, 'utf8' );
	// wordpress.org: the plugin's pictures ship with it (public/images, linked
	// by webpack); none may load from a bPlugins server.
	if ( /https?:\/\/[^"'`\s)]*bplugins\.com\/[^"'`\s)]*\.(png|jpe?g|gif|webp|svg)\b/i.test( text ) ) {
		problems.push( `${ rel }: loads an image from a bPlugins server (ship it in public/images instead)` );
	}
	if ( isCss ) {
		// No remote @import at all (see REMOTE_IMPORT in webpack.config.js).
		if ( /@import\s+(url\()?\s*['"]?(https?:)?\/\//i.test( text ) ) {
			problems.push( `${ rel }: imports a remote stylesheet (Google Fonts, ...)` );
		}
		// Pro-lock styling (see PRO_LOCK_SELECTOR in webpack.config.js) must not ship.
		if ( /\.(labelPro|labelProActive|bplProIdentifier|bPlProBadge)\b|\.bPlNotice\.premium\b/.test( text ) ) {
			problems.push( `${ rel }: contains Pro-lock CSS (.labelPro, .bPlNotice.premium, ...)` );
		}
		// The dashboard must not hide other plugins' or core admin notices (see
		// HIDE_NOTICES in webpack.config.js): no rule may target bare .notice etc.
		const hides = [];
		require( 'postcss' ).parse( text ).walkRules( ( rule ) => {
			rule.selectors.filter( ( s ) => /^(\.notice|\.fs-notice|\.fs-has-title|\.fs_notice_board|div\.fs-notice\.(promotion|success|updated))$/.test( s.trim() ) ).forEach( ( s ) => hides.push( s ) );
		} );
		if ( hides.length ) {
			problems.push( `${ rel }: has rules for all admin notices (${ [ ...new Set( hides ) ].join( ', ' ) })` );
		}
	}
	if ( isJs ) {
		// Every translatable string needs the text domain (see
		// build-tools/add-text-domain-loader.js). In the minified build a call
		// without one reads (0,x.__)("Text").
		const str = '"(?:[^"\\\\]|\\\\.)*"';
		const bare = ( text.match( new RegExp( `\\.__\\)\\(${ str }\\)`, 'g' ) ) || [] ).length;
		if ( bare ) {
			problems.push( `${ rel }: ${ bare } translation call(s) without the ${ SLUG } text domain` );
		}
		// No premium branches (see build-tools/strip-premium-loader.js).
		if ( /\bisPremium\b/.test( text ) ) {
			problems.push( `${ rel }: still branches on isPremium` );
		}
	}
}
if ( problems.length ) {
	fail( `Build check failed:\n  - ${ problems.join( '\n  - ' ) }` );
}
console.log( '✓ Build complete, images bundled, no remote imports, no Pro-lock CSS, admin notices not hidden, every string has the text domain, no isPremium branches.' );

// ── 6. Zip ──────────────────────────────────────────────────────────────────
step( 6, 'Zip' );
run( process.execPath, [ path.join( __dirname, 'plugin-zip.js' ), '--out', OUT_DIR ], 'Zip' );
console.log( '\n✓ All checks passed.\n' );
