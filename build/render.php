<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

$prefix = 'psbParallaxSection';
$id = wp_unique_id( "$prefix-" );

use PSB\GetCSS as GetCSS;

// The bundled default background image: view.js redraws the styles from
// data-attributes, so it needs the real URL, not the block.json marker.
if ( isset( $attributes['background']['image']['url'] ) ) {
	$attributes['background']['image']['url'] = GetCSS::bgUrl( $attributes['background']['image']['url'] );
}

// Every value that goes into the CSS below is cleaned and type-checked by GetCSS
// (a length, a colour, a keyword…). A value of the wrong type is drawn with the
// block.json default; the saved block is not changed.
$minHeight     = GetCSS::length( $attributes['minHeight'] ?? '', '700px' );
$verticalAlign = GetCSS::keyword( $attributes['verticalAlign'] ?? '', GetCSS::JUSTIFY, 'center' );
$textAlign     = GetCSS::keyword( $attributes['textAlign'] ?? '', GetCSS::TEXT_ALIGN, 'center' );
$speed         = $attributes['speed'] ?? '';

// Styles
$bgCSS = GetCSS::getBackgroundCSS( $attributes['background'] ?? [] );
// A block saved with the Leaf theme (Pro) has dark text made for Leaf's light
// background; its own background setting was not used by Leaf. Draw it with
// the Leaf colours so the text stays readable.
if ( 'theme4' === ( $attributes['selectedTheme'] ?? '' ) ) {
	$t4    = $attributes['styles']['t4Styles']['backgroundColors'] ?? [];
	$t4    = is_array( $t4 ) ? $t4 : [];
	$upper = GetCSS::color( $t4['upper'] ?? '', '#f0fdf4' );
	$lower = GetCSS::color( $t4['lower'] ?? '', '#dcfce7' );
	$bgCSS = "background: linear-gradient(to bottom, $upper, $lower);";
}
$paddingCSS = GetCSS::getSpaceCSS( $attributes['padding'] ?? [] );

$mainSl = "#$id";
// Default effect: the 1920px-tall background layer must stay inside the section
// from the first paint (before view.js runs), not spill over the page.
// The free plugin has only the Default theme: a block saved with a theme from
// Parallax Section Pro is drawn as Default too, and its saved theme is kept
// (same rule as src/utils/theme.js).
$clipCSS = 'position: relative; overflow: hidden;';
$styles = "
  $mainSl{
    min-height: $minHeight;
    $clipCSS
  }
  $mainSl .psbParallaxSection{
    justify-content: $verticalAlign;
    text-align: $textAlign;
    min-height: $minHeight;
    padding: $paddingCSS;
  }
  $mainSl .psbParallaxImg{
    $bgCSS
  }
";

// wordpress.org ("Use wp_enqueue commands"): the CSS is attached to the block's own
// front-end style (block.json "style"), not printed in its own style tag. If that style was
// already printed (a classic theme prints block styles in <head>), a style handle with no
// file carries it instead; WordPress prints it in the footer. The values are cleaned
// above; stripping tags keeps a closing style tag out (as core does for Additional CSS).
$psb_style = generate_block_asset_handle( 'psb/parallax', 'style' );
if ( ! wp_style_is( $psb_style, 'registered' ) || wp_style_is( $psb_style, 'done' ) ) {
	$psb_style = 'psb-parallax-inline';
	if ( ! wp_style_is( $psb_style, 'registered' ) ) {
		wp_register_style( $psb_style, false, [], PSB_VERSION );
	}
}
wp_enqueue_style( $psb_style );
wp_add_inline_style( $psb_style, wp_strip_all_tags( $styles ) );

// First paint, before any stylesheet or view.js: keep the tall background layer inside
// the section (inline style attribute; the same values as the rules above).
$wrapper = get_block_wrapper_attributes( [ 'style' => "min-height: $minHeight; $clipCSS" ] );

?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo $wrapper; ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo( esc_attr( wp_json_encode( $attributes) ) ); ?>'
>

  <div class='psbParallaxImg' data-speed='<?php echo esc_attr( $speed ) ?>'></div>

  <div class='psbParallaxSection'>
    <?php // One wrapper inside the flex column (as in the editor), so the blocks' margins collapse normally instead of doubling. ?>
    <div class='psbParallaxSection__content'>
    <?php
    // $content is the inner blocks, already rendered (and filtered when saved) by
    // WordPress — print it as is, like core container blocks do. Running it through
    // wp_kses() again stripped SVG (social icons), form fields, video sources, etc.
    // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
    echo $content;
    ?>
    </div>
  </div>
</div>