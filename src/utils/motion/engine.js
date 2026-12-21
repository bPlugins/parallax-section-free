/**
 * Shared scroll-motion engine for the effect blocks (Parallax Layers first;
 * future effect blocks reuse it). Works on the front end and inside the
 * editor iframe: it always uses the element's own window/document.
 *
 * trackScroll( el, onProgress, options ) calls onProgress( p ) on every frame
 * the value changes, where p is the element's position relative to the
 * viewport centre:  -1 = its centre is one "travel" below the viewport centre,
 * 0 = centred, 1 = one travel above. Clamped to [-1.25, 1.25].
 *
 * It sleeps while the element is off-screen, eases toward the target when
 * `smooth` is on, and reports a single 0 (no motion) for reduced motion.
 * Returns a cleanup function.
 */
// Kept dependency-free (no utils/functions → immer) so front-end bundles stay small.
export const viewOf = ( el ) => {
	const doc = el?.ownerDocument || document;
	return { doc, win: doc.defaultView || window };
};

// Scroll events from ANY scroller (window, or the editor's scrolling panel)
// reach the document in the capture phase.
const onScrollOf = ( el, fn ) => {
	const { doc } = viewOf( el );
	doc.addEventListener( 'scroll', fn, { passive: true, capture: true } );
	return () => doc.removeEventListener( 'scroll', fn, { capture: true } );
};

const EASE = 0.12; // share of the remaining distance covered per frame
const EPS = 0.0005;

export const prefersReducedMotion = ( win ) => !! win?.matchMedia?.( '(prefers-reduced-motion: reduce)' ).matches;

/**
 * Motion scale for the current screen: 1 = full, 0.5 = reduced, 0 = off.
 * mode: 'full' | 'reduced' | 'off' (applies at ≤ 767px wide).
 */
export const mobileScale = ( win, mode = 'reduced' ) => {
	if ( ! win?.matchMedia?.( '(max-width: 767px)' ).matches ) {
		return 1;
	}
	return { full: 1, reduced: 0.5, off: 0 }[ mode ] ?? 0.5;
};

export const trackScroll = ( el, onProgress, { smooth = true } = {} ) => {
	if ( ! el ) {
		return () => {};
	}
	const { win } = viewOf( el );

	if ( prefersReducedMotion( win ) ) {
		onProgress( 0 );
		return () => {};
	}

	return follow( el, () => {
		const rect = el.getBoundingClientRect();
		const vh = win.innerHeight || 1;
		const travel = ( vh + rect.height ) / 2 || 1;
		const centre = rect.top + rect.height / 2;
		return Math.max( -1.25, Math.min( 1.25, ( vh / 2 - centre ) / travel ) );
	}, onProgress, { smooth, eps: EPS } );
};

// The shared loop: measure() → target, eased (or not) toward it every frame;
// sleeps while `el` is off-screen. Returns a cleanup function.
const follow = ( el, measure, onProgress, { smooth, eps } ) => {
	const { win } = viewOf( el );
	let target = 0;
	let current = null;
	let raf = 0;
	let visible = true;

	const frame = () => {
		raf = 0;
		if ( null === current || ! smooth ) {
			current = target;
		} else {
			current += ( target - current ) * EASE;
			if ( Math.abs( target - current ) < eps ) {
				current = target;
			}
		}
		onProgress( current );
		if ( current !== target ) {
			raf = win.requestAnimationFrame( frame );
		}
	};

	const wake = () => {
		if ( ! visible ) {
			return;
		}
		target = measure();
		if ( ! raf ) {
			raf = win.requestAnimationFrame( frame );
		}
	};

	let io = null;
	if ( win.IntersectionObserver ) {
		io = new win.IntersectionObserver( ( entries ) => {
			visible = entries.some( ( e ) => e.isIntersecting );
			wake();
		}, { rootMargin: '25% 0px' } );
		io.observe( el );
	}

	const offScroll = onScrollOf( el, wake );
	win.addEventListener( 'resize', wake );
	wake();

	return () => {
		offScroll();
		win.removeEventListener( 'resize', wake );
		io?.disconnect();
		if ( raf ) {
			win.cancelAnimationFrame( raf );
		}
	};
};
