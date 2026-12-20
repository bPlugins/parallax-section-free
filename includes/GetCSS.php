<?php
namespace PSB;

if ( ! defined( 'ABSPATH' ) ) { exit; }

class GetCSS{
	/**
	 * A block setting made safe to put inside a CSS declaration. Removes the
	 * characters that could end the declaration or the rule, or the <style>
	 * element (; { } < > " \), and control characters. Normal values (lengths,
	 * colours, keywords, gradients) contain none of them, so they are unchanged.
	 * Mirrors src/utils/css.js.
	 */
	static function val( $value ) {
		if ( is_int( $value ) || is_float( $value ) ) {
			return (string) $value;
		}
		if ( ! is_string( $value ) ) {
			return '';
		}
		$value = preg_replace( '/[\x00-\x1F\x7F]+/', ' ', $value );
		return trim( str_replace( [ ';', '{', '}', '<', '>', '"', '\\' ], '', $value ) );
	}

	/*
	 * Validators (wordpress.org review, SEC-4). Each one returns the cleaned value when
	 * it is the expected type, '' when it is empty (as before), and the given default
	 * when it is anything else. The saved block is never changed: an odd value is only
	 * replaced while the page is drawn. Every format the block settings produce passes
	 * (UnitControl lengths, box sides, hex/rgb/hsl colours, preset variables, linear/
	 * radial/conic gradients, the keyword selects). Mirrors src/utils/css.js.
	 */

	// Nothing that can load a file, hide text from a reader of the CSS, or escape.
	static function isSafe( $v ) {
		return ! preg_match( '/url\s*\(|\/\*|\*\/|expression\s*\(|@import|javascript:|behaviou?r\s*:|-moz-binding/i', $v );
	}

	private static function check( $value, $pattern, $default ) {
		$v = self::val( $value );
		if ( '' === $v ) {
			return '';
		}
		return ( self::isSafe( $v ) && preg_match( $pattern, $v ) ) ? $v : self::val( $default );
	}

	// A length: 20px, 1.5em, 80vh, 50%, 0, auto, calc()/clamp()/min()/max()/var().
	static function length( $value, $default = '' ) {
		return self::check( $value, '/^(?:-?(?:\d+|\d*\.\d+)(?:px|em|rem|%|vh|vw|vmin|vmax|svh|lvh|dvh|svw|lvw|dvw|ch|ex|pt|pc|cm|mm|in|fr)?|auto|inherit|initial|unset|fit-content|min-content|max-content|(?:calc|clamp|min|max|var)\(.*\))$/i', $default );
	}

	// A colour: #hex, rgb()/rgba()/hsl()/hsla() and other colour functions, var(--…), a colour name.
	static function color( $value, $default = '' ) {
		return self::check( $value, '/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\([^;]*\)|var\(--[\w-]+(?:\s*,[^;]*)?\)|[a-z]+)$/i', $default );
	}

	// A gradient (one or more): linear-, radial-, conic- or repeating-…-gradient(…).
	static function gradient( $value, $default = '' ) {
		return self::check( $value, '/^(?:repeating-)?(?:linear|radial|conic)-gradient\(.*\)$/i', $default );
	}

	// One of the given keywords.
	static function keyword( $value, $allowed, $default = '' ) {
		$v = self::val( $value );
		if ( '' === $v ) {
			return '';
		}
		return in_array( strtolower( $v ), array_merge( $allowed, [ 'inherit', 'initial', 'unset' ] ), true ) ? $v : $default;
	}

	// background-position / background-size: keywords and lengths only, e.g. "center center", "50% 20px", "cover".
	static function bgPlace( $value, $default = '' ) {
		return self::check( $value, '/^[a-z0-9.%\s-]+$/i', $default );
	}

	const JUSTIFY = [ 'flex-start', 'center', 'flex-end', 'start', 'end', 'top', 'bottom', 'space-between', 'space-around', 'space-evenly', 'stretch', 'normal' ];
	const TEXT_ALIGN = [ 'left', 'center', 'right', 'justify', 'start', 'end' ];
	const REPEAT = [ 'repeat', 'no-repeat', 'repeat-x', 'repeat-y', 'space', 'round' ];
	const ATTACHMENT = [ 'scroll', 'fixed', 'local' ];

	static function isValidCSS($property, $value) {
		if ( empty( $value ) && $value !== '0' && $value !== 0 ) {
			return '';
		}
		$value = self::val( $value );
		return '' === $value ? '' : "$property: $value;";
	}

	/**
	 * The default background image ships with the plugin. block.json stores the
	 * marker "psb-default-background" (it cannot know the plugin URL), and blocks
	 * saved by earlier versions may hold the old remote URL of the same image: both are
	 * drawn from the bundled file. Any other URL is returned unchanged.
	 * Mirrors src/utils/defaultBackground.js.
	 */
	static function bgUrl( $url ) {
		$url = is_string( $url ) ? $url : '';
		if ( 'psb-default-background' === $url || preg_match( '#^https?://templates\.bplugins\.com/.+/parallax-section-default\.jpg$#', $url ) ) {
			return PSB_DIR_URL . 'public/images/parallax-section-default.jpg';
		}
		return $url;
	}

	static function getBackgroundCSS( $bg, $isSolid = true, $isGradient = true, $isImage = true ) {
		$bg = is_array( $bg ) ? $bg : [];
		$type = $bg['type'] ?? 'solid';
		$color = $bg['color'] ?? '';
		$gradient = $bg['gradient'] ?? 'linear-gradient(135deg, #0040E3, #18D4FD)';
		$image = is_array( $bg['image'] ?? null ) ? $bg['image'] : [];
		$position = $bg['position'] ?? 'center center';
		$attachment = $bg['attachment'] ?? '';
		$repeat = $bg['repeat'] ?? '';
		$size = $bg['size'] ?? '';
		$overlayColor = $bg['overlayColor'] ?? '';

		// Defaults: the block.json defaults of the Parallax Section block.
		$gradient     = self::gradient( $gradient, 'linear-gradient(to bottom, #0f172a, #1e293b)' );
		$color        = self::color( $color, '#000' );
		$overlayColor = self::color( $overlayColor, 'rgba(0, 0, 0, 0.70)' );
		$position     = self::bgPlace( $position, 'center center' );
		$size         = self::bgPlace( $size, 'cover' );
		$repeat       = self::keyword( $repeat, self::REPEAT, 'no-repeat' );
		$attachment   = self::keyword( $attachment, self::ATTACHMENT, '' );

		if ( 'gradient' === $type && $isGradient ) {
			$styles = self::isValidCSS('background', $gradient);
		} elseif ( 'image' === $type && $isImage ) {
			// A URL with only URL characters, in double quotes; no " or \ that could end the string.
			$imgUrl = str_replace( [ '"', '\\' ], '', sanitize_url( self::bgUrl( $image['url'] ?? '' ) ) );
			$styles = "background: url(\"$imgUrl\");"
				. self::isValidCSS('background-color', $overlayColor)
				. self::isValidCSS('background-position', $position)
				. self::isValidCSS('background-size', $size)
				. self::isValidCSS('background-repeat', $repeat)
				. self::isValidCSS('background-attachment', $attachment)
				. self::isValidCSS('background-repeat', $repeat)
				. "background-blend-mode: overlay;";
		} else {
			$styles = $isSolid ? self::isValidCSS('background', $color) : '';
		}

		return $styles;
	}

	static function getSpaceCSS( $space ) {
		$space = is_array( $space ) ? $space : [];
		$side = $space['side'] ?? 2;
		$v = function ( $key ) use ( $space ) {
			return self::length( $space[ $key ] ?? '0px', '0px' );
		};

		$styles = ( 2 === $side ) ? $v( 'vertical' ) . ' ' . $v( 'horizontal' ) : $v( 'top' ) . ' ' . $v( 'right' ) . ' ' . $v( 'bottom' ) . ' ' . $v( 'left' );

		return $styles;
	}

	/*
	 * Parallax Layers (src/blocks/parallax-layers/render.php). Mirrors that block's utils/style.js.
	 */

	// Four box sides ("top right bottom left"), each a length; a missing side is 0.
	static function box( $b ) {
		if ( ! is_array( $b ) ) {
			return '';
		}
		$out = [];
		foreach ( [ 'top', 'right', 'bottom', 'left' ] as $side ) {
			$v     = isset( $b[ $side ] ) ? self::length( $b[ $side ], '0' ) : '';
			$out[] = '' === $v ? '0' : $v;
		}
		return implode( ' ', $out );
	}

	// The backdrop style of a Parallax Layers block. Defaults = that block's block.json defaults.
	static function layersBgStyle( $bg ) {
		$bg   = is_array( $bg ) ? $bg : [];
		$type = $bg['type'] ?? 'solid';
		if ( 'gradient' === $type ) {
			return 'background-image:' . self::gradient( $bg['gradient'] ?? '', 'linear-gradient(135deg, #0f172a, #312e81)' ) . ';';
		}
		$url = self::bgUrl( $bg['image']['url'] ?? '' ); // Bundled default image, see bgUrl().
		if ( 'image' === $type && $url ) {
			$css  = 'background-image:url("' . esc_url( $url ) . '");';
			$css .= 'background-position:' . self::bgPlace( $bg['position'] ?? 'center center', 'center center' ) . ';';
			$css .= 'background-size:' . ( self::bgPlace( $bg['size'] ?? '', 'cover' ) ?: 'cover' ) . ';';
			$css .= 'background-repeat:' . ( self::keyword( $bg['repeat'] ?? '', self::REPEAT, 'no-repeat' ) ?: 'no-repeat' ) . ';';
			if ( ! empty( $bg['attachment'] ) ) {
				$css .= 'background-attachment:' . self::keyword( $bg['attachment'], self::ATTACHMENT, 'scroll' ) . ';';
			}
			if ( ! empty( $bg['overlayColor'] ) ) {
				$css .= 'background-color:' . self::color( $bg['overlayColor'], 'transparent' ) . ';background-blend-mode:overlay;';
			}
			return $css;
		}
		return 'background-color:' . self::color( $bg['color'] ?? '', '#0b1020' ) . ';';
	}
}
