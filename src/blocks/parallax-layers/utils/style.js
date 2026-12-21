/**
 * Editor-side builders for the block's CSS variables, classes and background.
 * render.php builds the exact same output in PHP — keep the two in sync.
 */
import { bgOverhang } from '../../../utils/motion/layers';
import { withBgUrl } from '../../../utils/defaultBackground';
import { cssLength, cssColor, cssGradient, cssPlace, cssKeyword, TEXT_ALIGN, REPEAT, ATTACHMENT } from '../../../utils/css';

const VALIGN = { top: 'flex-start', center: 'center', bottom: 'flex-end' };

// Values are type-checked like PSB\GetCSS (render.php); defaults = block.json defaults.
const box = ( b ) => ( b ? [ 'top', 'right', 'bottom', 'left' ].map( ( s ) => cssLength( b[ s ], '0' ) || '0' ).join( ' ' ) : '' );

export const bgStyle = ( bg = {} ) => {
	const { type = 'solid', color = '', gradient = '', image = {}, position = 'center center', size = 'cover', repeat = 'no-repeat', attachment = '', overlayColor = '' } = withBgUrl( bg ) || {};
	if ( 'gradient' === type ) {
		return { backgroundImage: cssGradient( gradient, 'linear-gradient(135deg, #0f172a, #312e81)' ) };
	}
	if ( 'image' === type && image?.url ) {
		const s = {
			backgroundImage: `url("${ String( image.url ).replace( /["\\\s<>]/g, encodeURIComponent ) }")`,
			backgroundPosition: cssPlace( position, 'center center' ),
			backgroundSize: cssPlace( size, 'cover' ) || 'cover',
			backgroundRepeat: cssKeyword( repeat, REPEAT, 'no-repeat' ) || 'no-repeat',
		};
		if ( attachment ) {
			s.backgroundAttachment = cssKeyword( attachment, ATTACHMENT, 'scroll' );
		}
		if ( overlayColor ) {
			s.backgroundColor = cssColor( overlayColor, 'transparent' );
			s.backgroundBlendMode = 'overlay';
		}
		return s;
	}
	return { backgroundColor: cssColor( color, '#0b1020' ) };
};

export const layersVars = ( a ) => {
	const vars = {
		'--psb-mh-d': cssLength( a.minHeight?.desktop, '80vh' ),
		'--psb-mh-t': cssLength( a.minHeight?.tablet, '70vh' ),
		'--psb-mh-m': cssLength( a.minHeight?.mobile, '60vh' ),
		'--psb-pad-d': box( a.padding?.desktop ),
		'--psb-pad-t': box( a.padding?.tablet ),
		'--psb-pad-m': box( a.padding?.mobile ),
		'--psb-gap': cssLength( a.gap, '20px' ),
		'--psb-max': 'boxed' === a.contentWidth ? cssLength( a.maxWidth, '1140px' ) || '1140px' : 'none',
		'--psb-valign': VALIGN[ a.verticalAlign ] || 'center',
		'--psb-talign': cssKeyword( a.textAlign, TEXT_ALIGN, 'center' ) || 'center',
		'--psb-color': cssColor( a.textColor, '#ffffff' ),
		'--psb-overlay': cssColor( a.overlayColor, 'rgba(7, 11, 24, 0.55)' ) || 'transparent',
		'--psb-bg-over': `${ bgOverhang( a.bgSpeed, a.intensity ) }px`,
	};
	Object.keys( vars ).forEach( ( k ) => ! vars[ k ] && delete vars[ k ] );
	return vars;
};

export const layersClasses = ( a ) => [ 'psbLayers', a.clip ? 'has-clip' : '', a.textColor ? 'has-layer-color' : '' ].filter( Boolean ).join( ' ' );

export const motionSettings = ( a ) => ( {
	intensity: a.intensity,
	bgSpeed: a.bgSpeed,
	autoDepth: a.autoDepth,
	smooth: a.smooth,
	mobileMode: a.mobileMode,
} );
