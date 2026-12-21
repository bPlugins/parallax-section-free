/**
 * Plugin copy of bpl-tools/Admin/Blocks/Block.js (bpl-tools is never edited).
 * Swapped in by webpack.config.js. This free plugin has no Pro blocks in its
 * list, so the copy has no Pro badge, no "Get Pro" link and no switch label
 * that points at a Pro upgrade modal (wordpress.org: no lock UI). A required
 * block keeps its switch on and disabled, as before. Text domain added.
 *
 * @props block (required): single block data object (Object)
 * @props disableBlockName (required): names of currently disabled blocks (Array)
 * @props handleCheckboxChange (required): toggle handler called with (name, checked) (Function)
 * @props isSaving (required): whether a save is in progress (Boolean)
 * @props isLinks (optional): true (Boolean)
 */

import { __ } from '@wordpress/i18n';

import { demoIcon, docsIcon } from '../../../../bpl-tools/utils/icons';

const Block = ( { block, disableBlockName, handleCheckboxChange, isSaving, isLinks = true } ) => {
	const { name, title, icon, demo, docs, badge = '', required = false } = block;
	const enabled = ! disableBlockName.includes( name );
	const isRequired = true === required;

	return <div className={ `block ${ ! enabled ? 'disabled' : '' }` }>
		<div className='icon'>{ icon }</div>

		<div className='name'>
			<p className='blockTitle'>{ title }</p>
		</div>

		{ isLinks && <>
			{ demo && <a className='actionBtn' href={ demo } target='_blank' rel='noopener noreferrer'>
				{ demoIcon }
			</a> }

			{ docs && <a className='actionBtn' href={ docs } target='_blank' rel='noopener noreferrer'>
				{ docsIcon }
			</a> }
		</> }

		{ badge && <p className='blockBadge'>{ badge }</p> }

		{ isRequired && <p className='blockBadge blockRequiredBadge'>{ __( 'Required', 'parallax-section' ) }</p> }

		<label className='toggleSwitch'>
			<input
				type='checkbox'
				checked={ enabled }
				{ ...( isRequired ? {} : { onChange: ( e ) => handleCheckboxChange( name, e.target.checked ) } ) }
				disabled={ isSaving || isRequired }
			/>
			<span className='slider'></span>
		</label>
	</div>;
};
export default Block;
