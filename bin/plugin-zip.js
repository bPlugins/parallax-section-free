/**
 * Build a deployable plugin zip at manual-deployment/parallax-section.zip.
 *
 * This is the FREE plugin for wordpress.org, wrapped in a top-level
 * `parallax-section/` folder. Parallax Section Pro is a separate plugin in its
 * own repo (../parallax-section-pro) and is zipped from there.
 *
 * wordpress.org (Guideline 4, source code): the download holds only the
 * compiled plugin. The human-readable source (src/, build-tools/, package.json,
 * package-lock.json, webpack.config.js and the freemius-lite SDK source) is NOT
 * shipped; it is public on GitHub, tagged for each release, with build steps in
 * readme.txt, "Source code". Excludes node_modules and other dev-only files.
 *
 * wordpress.org (Guideline 5, trialware): the zip is refused if Pro or licence
 * code would slip in — Pro blocks, the premium Freemius SDK, licence
 * activation, isPremium / can_use_premium_code branches or Pro-lock styling.
 *
 * SECURITY: gulpfile.js and every freemius-config*.json are excluded on purpose.
 * freemius-config.json holds the live Freemius API secret key; shipping it inside
 * the plugin zip would hand that key to Freemius and to every customer who
 * downloads the plugin. Neither is needed at runtime — they are deploy tooling.
 *
 * Plain Node (no bash / rsync), so it runs the same from cmd, PowerShell, Git
 * Bash, macOS and Linux. Zips with the `zip` CLI when present, otherwise (Windows)
 * with bin/zip-fallback.ps1, which writes spec-correct forward-slash entries —
 * PowerShell's Compress-Archive writes backslashes that Freemius rejects.
 *
 * Usage: npm run pluginzip   (or: npm run plugin-zip)
 */
const fs = require( 'fs' );
const path = require( 'path' );
const { execFileSync, spawnSync } = require( 'child_process' );

const SLUG = 'parallax-section';
const ROOT = path.join( __dirname, '..' );
// `--out zip` writes to <root>/zip instead (npm run zip does this after all
// checks and a clean build, see bin/release-zip.js).
const outArg = process.argv.indexOf( '--out' );
const OUT_DIR = outArg > -1 && process.argv[ outArg + 1 ] ? process.argv[ outArg + 1 ] : 'manual-deployment';
const OUT = path.join( ROOT, OUT_DIR );
const STAGE = path.join( OUT, SLUG );
const ZIP = path.join( OUT, `${ SLUG }.zip` );

// Root-level entries that never ship.
const ROOT_EXCLUDE = new Set( [
	'node_modules',
	'bin',
	'workflow',
	'video',
	'pcp-report',
	'manual-deployment',
	'zip',
	'gulpfile.js',
	'todo.txt',
	// make-pot output for translators; translations come from translate.wordpress.org.
	'languages',
	// Human-readable source + build setup: the download ships only the compiled
	// plugin; the source is public on GitHub (see readme.txt, "Source code").
	'src',
	'build-tools',
	'package.json',
	'package-lock.json',
	'webpack.config.js',
] );

// Nested folders that never ship (relative POSIX paths under the root).
// The freemius-lite SDK source is excluded too; only its compiled build ships.
const NESTED_EXCLUDE = new Set( [
	'vendor/freemius-lite/src',
] );

// Excluded at any depth.
const skip = ( name, isRoot, rel ) =>
	( isRoot && ( ROOT_EXCLUDE.has( name ) || name.startsWith( '.' ) || /^freemius-config.*\.json$/.test( name ) ) ) ||
	( rel && NESTED_EXCLUDE.has( rel ) ) ||
	name.endsWith( '.zip' ) ||
	name.endsWith( '.md' ) ||
	'.DS_Store' === name;

const fail = ( msg ) => {
	// eslint-disable-next-line no-console
	console.error( `✖ ${ msg }` );
	process.exit( 1 );
};

// Refuse to package a half-built plugin.
if ( ! fs.existsSync( path.join( ROOT, 'build', 'index.js' ) ) ) {
	fail( 'build/ is missing — run `npm run build` first.' );
}

fs.rmSync( STAGE, { recursive: true, force: true } );
fs.rmSync( ZIP, { force: true } );
fs.mkdirSync( STAGE, { recursive: true } );

// ── Stage ───────────────────────────────────────────────────────────────────
const copy = ( from, to, isRoot = false, relBase = '' ) => {
	for ( const entry of fs.readdirSync( from, { withFileTypes: true } ) ) {
		const rel = relBase ? `${ relBase }/${ entry.name }` : entry.name;
		if ( skip( entry.name, isRoot, rel ) ) {
			continue;
		}
		const src = path.join( from, entry.name );
		const dest = path.join( to, entry.name );
		if ( entry.isDirectory() ) {
			fs.mkdirSync( dest, { recursive: true } );
			copy( src, dest, false, rel );
		} else if ( entry.isFile() ) {
			fs.copyFileSync( src, dest );
		}
	}
};
copy( ROOT, STAGE, true );

// Belt and braces: the secret key must never end up in the zip.
const leaked = [];
const scan = ( dir ) => {
	for ( const entry of fs.readdirSync( dir, { withFileTypes: true } ) ) {
		const p = path.join( dir, entry.name );
		if ( entry.isDirectory() ) {
			scan( p );
		} else if ( /^(freemius-config.*\.json|gulpfile\.js)$/.test( entry.name ) ) {
			leaked.push( path.relative( STAGE, p ) );
		}
	}
};
scan( STAGE );
if ( leaked.length ) {
	fs.rmSync( STAGE, { recursive: true, force: true } );
	fail( `Refusing to zip deploy secrets: ${ leaked.join( ', ' ) }` );
}

// ── No Pro or licence code (wordpress.org Guideline 5) ─────────────────────
// Blocks this free plugin may ship in build/blocks/.
const FREE_BLOCKS = [ 'parallax-layers' ];
// Files and folders that belong to Parallax Section Pro only.
const PRO_PATHS = [
	'vendor/freemius', 'includes/fs.php', 'includes/LicenseActivation.php', 'includes/upgradePage.php',
	// Motion engines of the Pro blocks (Horizontal Scroll, Cinematic Reveal, Video Scrub).
	'src/utils/motion/hscroll.js', 'src/utils/motion/reveal.js', 'src/utils/motion/scrub.js',
];
// Text that only Pro or lock code contains.
const PRO_TEXT = /isPremium|psIsPremium|pipecheck|can_use_premium_code|@fs_premium_only|wp_org_gatekeeper|bplLicenseActive|activate_license|labelPro|bplProIdentifier|bPlProBadge|bpl-psb-view-update-modal|bpl-psb-pro-badge/;
// Not scanned:
// - freemius-lite (the optional usage-data opt-in) is left as it is for now and
//   has generic method names (can_use_premium_code, is_premium);
// - build-tools/strip-premium-loader.js and webpack.config.js name isPremium and
//   the Pro-lock classes because they remove them at build time.
// Everything staged is scanned (src/ no longer ships; it is not staged).
// No images, fonts or styles loaded from other servers (wordpress.org Guideline 8):
// these hosts once served the default image, icons and fonts; they are bundled
// or removed now (WPORG-AUDIT.md, section 3).
const REMOTE_ASSET = /templates\.bplugins\.com|ps\.w\.org|bplugins\.com\/wp-content|fonts\.googleapis\.com|fonts\.gstatic\.com|images\.unsplash\.com|assets\.mixkit\.co/;
// A minified __( "text" ) with nothing after the text, i.e. no text domain.
const NO_DOMAIN_I18N = /\.__\)\("(?:[^"\\]|\\.)*"\)/;
const HIDES_NOTICES =/(^|[,}])\s*\.notice\s*[,{][^}]*display\s*:\s*none/;
const NOT_SCANNED = [ 'vendor/freemius-lite', 'includes/fs-lite.php', 'build-tools', 'webpack.config.js' ];

const problems = [];
for ( const rel of PRO_PATHS ) {
	if ( fs.existsSync( path.join( STAGE, rel ) ) ) {
		problems.push( `${ rel } (Pro only)` );
	}
}
const blocksDir = path.join( STAGE, 'build', 'blocks' );
if ( fs.existsSync( blocksDir ) ) {
	for ( const name of fs.readdirSync( blocksDir ) ) {
		if ( ! FREE_BLOCKS.includes( name ) ) {
			problems.push( `build/blocks/${ name } (not a free block)` );
		}
	}
}
const scanText = ( dir ) => {
	for ( const entry of fs.readdirSync( dir, { withFileTypes: true } ) ) {
		const p = path.join( dir, entry.name );
		const rel = path.relative( STAGE, p ).split( path.sep ).join( '/' );
		if ( NOT_SCANNED.some( ( n ) => rel === n || rel.startsWith( n + '/' ) ) ) {
			continue;
		}
		if ( entry.isDirectory() ) {
			scanText( p );
		} else if ( /\.(php|js|css|json)$/.test( entry.name ) ) {
			const text = fs.readFileSync( p, 'utf8' );
			const m = text.match( PRO_TEXT );
			if ( m ) {
				problems.push( `${ rel } contains "${ m[ 0 ] }"` );
			}
			const r = text.match( REMOTE_ASSET );
			if ( r ) {
				problems.push( `${ rel } loads from "${ r[ 0 ] }" (bundle it instead)` );
			}
			// Every PHP file stops when loaded directly (freemius-lite is not scanned).
			if ( rel.endsWith( '.php' ) && ! text.includes( "defined( 'ABSPATH' )" ) ) {
				problems.push( `${ rel } has no ABSPATH guard` );
			}
			// Every translatable string carries this plugin's text domain
			// (build-tools/add-text-domain-loader.js adds it to bpl-tools' calls).
			if ( rel.startsWith( 'build/' ) && rel.endsWith( '.js' ) ) {
				const noDomain = text.match( NO_DOMAIN_I18N );
				if ( noDomain ) {
					problems.push( `${ rel } has translation calls without a text domain, e.g. ${ noDomain[ 0 ] }` );
				}
			}
			// Guideline 11: never hide WordPress's or other plugins' admin notices.
			if ( rel.endsWith( '.css' ) && HIDES_NOTICES.test( text ) ) {
				problems.push( `${ rel } hides admin notices (.notice { display: none })` );
			}
		}
	}
};
scanText( STAGE );
if ( problems.length ) {
	fs.rmSync( STAGE, { recursive: true, force: true } );
	fail( `Refusing to zip Pro or licence code, or remote assets:\n  ${ problems.join( '\n  ' ) }` );
}

// ── Zip ─────────────────────────────────────────────────────────────────────
const hasZip = 0 === spawnSync( 'zip', [ '-v' ], { stdio: 'ignore' } ).status;
try {
	if ( hasZip ) {
		execFileSync( 'zip', [ '-rqX', `${ SLUG }.zip`, SLUG ], { cwd: OUT, stdio: 'inherit' } );
	} else if ( 'win32' === process.platform ) {
		execFileSync( 'powershell.exe', [
			'-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
			'-File', path.join( __dirname, 'zip-fallback.ps1' ),
			'-Stage', STAGE,
			'-Zip', ZIP,
		], { stdio: 'inherit' } );
	} else {
		fail( 'No `zip` command found — install zip (e.g. apt install zip) and retry.' );
	}
} finally {
	fs.rmSync( STAGE, { recursive: true, force: true } );
}

const kb = Math.round( fs.statSync( ZIP ).size / 1024 );
// eslint-disable-next-line no-console
console.log( `✓ Created ${ OUT_DIR }/${ SLUG }.zip  (${ kb >= 1024 ? ( kb / 1024 ).toFixed( 1 ) + ' MB' : kb + ' KB' })` );
