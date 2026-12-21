#!/usr/bin/env node
/**
 * Refreshes src/admin/utils/product.json: the Pro plans, prices and free vs Pro
 * feature lists shown on the dashboard's Pricing and Feature Comparison pages.
 *
 * The WordPress.org build ships this data instead of letting the admin's
 * browser fetch it from api.bplugins.com (no request to our servers).
 * Only the fields the pages use are kept (id, slug, title, plans).
 * Same approach as Section Collection's bin/product-data.js.
 *
 * Run by bin/release-zip.js before the build (npm run zip). If the API can't
 * be reached the saved file is kept and a warning is printed.
 *
 *   node bin/product-data.js
 */

const fs = require( 'fs' );
const path = require( 'path' );

const PRODUCT_ID = '19833';
const URL = `https://api.bplugins.com/wp-json/bpl/v1/products/${ PRODUCT_ID }`;
const OUT = path.join( __dirname, '..', 'src', 'admin', 'utils', 'product.json' );

// What the FREE plugin really does (WordPress.org guideline 9: the Pricing and
// Feature Comparison pages must not misstate the free plugin). The API's free
// list matched it on 20 Dec 2026; this list is used so a change on the sales
// site can't put a Pro feature into the free column. The Pro plan shows these
// plus only what Pro adds.
const FREE_FEATURES = [
	'Parallax Section block, a scrolling image background',
	'Parallax Layers block, every block inside moves at its own depth',
	'Image, gradient and solid backgrounds with overlay colour',
	'Speed control and Smooth motion',
	'Put any blocks inside: headings, buttons, images, forms',
	'Mobile motion options and reduced-motion support',
	'Shortcode to reuse any section anywhere',
	'Turn blocks on or off from the dashboard',
	'Lightweight and performance optimized',
	'Fully mobile responsive',
].map( ( title ) => ( { title, description: null } ) );

// Freemius cuts feature titles at 64 characters; complete the ones we know.
const FULL_TITLES = {
	'5 Pro Parallax Section effects: Blur, Sticky, Particle, Leaf and': '5 Pro Parallax Section effects: Blur, Sticky, Particle, Leaf and Scroll Zoom',
};

const honestFeatures = ( plans ) => {
	const free = plans.find( ( p ) => 'free' === p.name );
	const oldFree = new Set( ( free?.features || [] ).map( ( f ) => f.title ) );
	return plans.map( ( p ) => ( {
		...p,
		features: 'free' === p.name
			? FREE_FEATURES
			: [ ...FREE_FEATURES, ...( p.features || [] ).filter( ( f ) => ! oldFree.has( f.title ) && ! FREE_FEATURES.some( ( ff ) => ff.title === f.title ) ) ],
	} ) );
};

const keep = ( data ) => ( {
	id: String( data.id ),
	slug: data.slug,
	title: data.title,
	plans: ( data.plans || [] ).map( ( plan ) => {
		const out = {
			id: plan.id,
			name: plan.name,
			title: plan.title,
			description: plan.description,
		};
		if ( plan.pricing ) {
			out.pricing = plan.pricing;
		}
		out.features = plan.features || [];
		return out;
	} ),
} );

// Complete known cut titles; otherwise drop a cut "( … )" note.
const fixCutTitles = ( plans ) => plans.map( ( plan ) => ( {
	...plan,
	features: ( plan.features || [] ).map( ( f ) => {
		const t = String( f.title || '' );
		if ( FULL_TITLES[ t ] ) {
			return { ...f, title: FULL_TITLES[ t ] };
		}
		const open = t.lastIndexOf( '(' );
		return open > 0 && t.indexOf( ')', open ) < 0 ? { ...f, title: t.slice( 0, open ).trim() } : f;
	} ),
} ) );

( async () => {
	try {
		const res = await fetch( URL, { signal: AbortSignal.timeout( 20000 ) } );
		if ( ! res.ok ) {
			throw new Error( `${ res.status } ${ res.statusText }` );
		}
		const data = keep( await res.json() );
		data.plans = fixCutTitles( honestFeatures( data.plans ) );
		if ( data.id !== PRODUCT_ID || ! data.plans.length ) {
			throw new Error( 'unexpected answer (wrong product or no plans)' );
		}
		const json = JSON.stringify( data, null, '\t' ) + '\n';
		const old = fs.existsSync( OUT ) ? fs.readFileSync( OUT, 'utf8' ) : '';
		fs.writeFileSync( OUT, json );
		console.log( old === json ? 'Product data unchanged.' : `Product data updated (${ data.plans.length } plans).` );
	} catch ( e ) {
		if ( ! fs.existsSync( OUT ) ) {
			console.error( `Product data: ${ e.message }, and no saved copy exists.` );
			process.exit( 1 );
		}
		console.warn( `⚠ Product data not refreshed (${ e.message }); the saved copy is used.` );
		const saved = JSON.parse( fs.readFileSync( OUT, 'utf8' ) );
		saved.plans = fixCutTitles( honestFeatures( saved.plans ) );
		fs.writeFileSync( OUT, JSON.stringify( saved, null, '\t' ) + '\n' );
	}
} )();
