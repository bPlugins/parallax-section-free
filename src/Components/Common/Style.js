import { getSpaceCSS } from '../../../../bpl-tools/utils/getCSS';
import { getBackgroundCSS } from '../../../../bpl-tools/utils/getCSS';
import { shownTheme } from '../../utils/theme';
import { withBgUrl } from '../../utils/defaultBackground';
import { cssColor, cssLength, cssKeyword, cssBackground, cssSpace, JUSTIFY, TEXT_ALIGN } from '../../utils/css';

// CSS for the Default parallax theme (the free plugin's theme). A block saved
// with a Pro theme is drawn as Default too (see utils/theme.js).
const Style = ({ attributes, id }) => {
	const { selectedTheme } = attributes;
	// Every value that goes into the CSS is cleaned and type-checked (utils/css.js),
	// like render.php; a value of the wrong type is drawn with the block.json default.
	const verticalAlign = cssKeyword(attributes.verticalAlign, JUSTIFY, 'center');
	const textAlign = cssKeyword(attributes.textAlign, TEXT_ALIGN, 'center');
	const minHeight = cssLength(attributes.minHeight, '700px');
	const padding = cssSpace(attributes.padding);
	const background = cssBackground(withBgUrl(attributes.background), { color: '#000', gradient: 'linear-gradient(to bottom, #0f172a, #1e293b)', overlayColor: 'rgba(0, 0, 0, 0.70)' });

	const mainSl = `#${id}`;

	// A block saved with the Leaf theme (Pro) has dark text made for Leaf's light
	// background: draw it with the Leaf colours (same rule as render.php).
	const t4 = attributes.styles?.t4Styles?.backgroundColors || {};
	const bgCSS = 'theme4' === selectedTheme
		? `background: linear-gradient(to bottom, ${cssColor(t4.upper, '#f0fdf4')}, ${cssColor(t4.lower, '#dcfce7')});`
		: getBackgroundCSS(background);

	const isDefault = 'default' === shownTheme(selectedTheme);

	return (
    <style
      dangerouslySetInnerHTML={{
        __html: `

		${isDefault ? `${mainSl}{ position: relative; overflow: hidden; }` : ''}

		${mainSl}{
			min-height: ${minHeight};
		}

		${mainSl} .psbParallaxSection{
			justify-content: ${verticalAlign};
			text-align: ${textAlign};
			min-height: ${minHeight};
			padding: ${getSpaceCSS(padding)};
		}

		${mainSl} .psbParallaxImg{
			${bgCSS}
		}

		`.replace(/\s+/g, " "),
      }}
    />
  );
}

export default Style;
