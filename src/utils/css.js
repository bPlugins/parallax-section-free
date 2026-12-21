/**
 * Block settings made safe to put inside a CSS declaration. Removes the
 * characters that could end the declaration or the rule, or the <style>
 * element (; { } < > " \), and control characters. Normal values (lengths,
 * colours, keywords, gradients) contain none of them, so they are unchanged.
 * Mirrors PSB\GetCSS::val() in includes/GetCSS.php.
 */
export const cssVal = ( value ) => {
	if ( 'number' === typeof value ) {
		return Number.isFinite( value ) ? String( value ) : '';
	}
	if ( 'string' !== typeof value ) {
		return '';
	}
	// eslint-disable-next-line no-control-regex
	return value.replace( /[\u0000-\u001F\u007F]+/g, ' ' ).replace( /[;{}<>"\\]/g, '' ).trim();
};

/**
 * The same for every string in a settings object (background, padding).
 * The image URL is left to bpl-tools' getBackgroundCSS, which cleans it and
 * puts it in quotes.
 */
export const cssObj = ( obj ) => {
	if ( ! obj || 'object' !== typeof obj ) {
		return obj;
	}
	const out = {};
	Object.keys( obj ).forEach( ( key ) => {
		const v = obj[ key ];
		out[ key ] = 'string' === typeof v ? cssVal( v ) : v;
	} );
	return out;
};

/*
 * Validators: the same rules as PSB\GetCSS in includes/GetCSS.php (wordpress.org
 * review, SEC-4). Each returns the cleaned value when it is the expected type,
 * '' when it is empty, and the given default when it is anything else. Saved
 * blocks are never changed; an odd value is only replaced while drawing.
 */
const UNSAFE = /url\s*\(|\/\*|\*\/|expression\s*\(|@import|javascript:|behaviou?r\s*:|-moz-binding/i;
const check = ( value, re, def ) => {
	const v = cssVal( value );
	if ( '' === v ) {
		return '';
	}
	return ! UNSAFE.test( v ) && re.test( v ) ? v : cssVal( def );
};
const LENGTH = /^(?:-?(?:\d+|\d*\.\d+)(?:px|em|rem|%|vh|vw|vmin|vmax|svh|lvh|dvh|svw|lvw|dvw|ch|ex|pt|pc|cm|mm|in|fr)?|auto|inherit|initial|unset|fit-content|min-content|max-content|(?:calc|clamp|min|max|var)\(.*\))$/i;
const COLOR = /^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\([^;]*\)|var\(--[\w-]+(?:\s*,[^;]*)?\)|[a-z]+)$/i;
const GRADIENT = /^(?:repeating-)?(?:linear|radial|conic)-gradient\(.*\)$/i;
const PLACE = /^[a-z0-9.%\s-]+$/i;

export const cssLength = ( v, def = '' ) => check( v, LENGTH, def );
export const cssColor = ( v, def = '' ) => check( v, COLOR, def );
export const cssGradient = ( v, def = '' ) => check( v, GRADIENT, def );
export const cssPlace = ( v, def = '' ) => check( v, PLACE, def );
export const cssKeyword = ( value, allowed, def = '' ) => {
	const v = cssVal( value );
	if ( '' === v ) {
		return '';
	}
	return [ ...allowed, 'inherit', 'initial', 'unset' ].includes( v.toLowerCase() ) ? v : def;
};

export const JUSTIFY = [ 'flex-start', 'center', 'flex-end', 'start', 'end', 'top', 'bottom', 'space-between', 'space-around', 'space-evenly', 'stretch', 'normal' ];
export const TEXT_ALIGN = [ 'left', 'center', 'right', 'justify', 'start', 'end' ];
export const REPEAT = [ 'repeat', 'no-repeat', 'repeat-x', 'repeat-y', 'space', 'round' ];
export const ATTACHMENT = [ 'scroll', 'fixed', 'local' ];

/**
 * A background settings object with every CSS value checked (as
 * GetCSS::getBackgroundCSS()). `defs` holds the block's block.json defaults.
 */
export const cssBackground = ( bg, defs = {} ) => {
	if ( ! bg || 'object' !== typeof bg ) {
		return bg;
	}
	return {
		...bg,
		color: cssColor( bg.color, defs.color ?? '' ),
		gradient: cssGradient( bg.gradient, defs.gradient ?? '' ),
		overlayColor: cssColor( bg.overlayColor, defs.overlayColor ?? '' ),
		position: cssPlace( bg.position, 'center center' ),
		size: cssPlace( bg.size, 'cover' ),
		repeat: cssKeyword( bg.repeat, REPEAT, 'no-repeat' ),
		attachment: cssKeyword( bg.attachment, ATTACHMENT, '' ),
	};
};

/** Box sides (padding) with every side checked as a length. */
export const cssSpace = ( obj ) => {
	if ( ! obj || 'object' !== typeof obj ) {
		return obj;
	}
	const out = { ...obj };
	[ 'vertical', 'horizontal', 'top', 'right', 'bottom', 'left' ].forEach( ( k ) => {
		if ( k in out ) {
			out[ k ] = cssLength( out[ k ], '0px' );
		}
	} );
	return out;
};
