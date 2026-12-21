import { __, sprintf } from '@wordpress/i18n';
import BplBlocks from '../../../../bpl-tools/Admin/Blocks';
import { demoIcon } from '../../../../bpl-tools/utils/icons';

import { proBlocks } from '../utils/data';

/**
 * Dashboard "Blocks" page.
 *
 * Top: the blocks in this plugin, with the usual on/off switches (Parallax
 * Section is required; Parallax Layers can be switched off).
 *
 * Below: the blocks in Parallax Section Pro, a separate plugin, for
 * information only. They are plain cards with a demo link: no switches and
 * no locked controls, and none of their code is in this plugin.
 */
const ProBlockCard = ( { icon, title, demo } ) => <div className='block'>
	<div className='icon'>{icon}</div>

	<div className='name'>
		<p className='blockTitle'>{title}</p>
	</div>

	{demo && <a className='actionBtn' href={demo} target='_blank' rel='noopener noreferrer' title={__( 'Live demo', 'parallax-section' )} aria-label={sprintf( /* translators: %s: block name */ __( '%s live demo', 'parallax-section' ), title )}>
		{demoIcon}
	</a>}

	<p className='blockBadge blockProBadge'>{__( 'Pro', 'parallax-section' )}</p>
</div>;

const Blocks = ( props ) => {
	const { allBlocks = [] } = props;

	return <>
		<BplBlocks {...props} pageTitle={sprintf( /* translators: %d: number of blocks */ __( 'All Blocks (%d)', 'parallax-section' ), allBlocks.length )} />

		<div className='bPlDashboardBlocks psbProBlocksPage'>
			<div className='blocksContent'>
				<div className='blocksGroup'>
					<h3 className='groupTitle'>{__( 'In Parallax Section Pro', 'parallax-section' )}</h3>
					<p className='psbProBlocksNote'>{__( 'These blocks come with Parallax Section Pro, a separate plugin. Open a demo to see one in action.', 'parallax-section' )}</p>

					<div className='dashboardBlocks'>
						{proBlocks.map( ( { name, icon, title, demo } ) => <ProBlockCard key={name} icon={icon} title={title} demo={demo} /> )}
					</div>

					<p className='psbProBlocksCta'>
						<a href='#/pricing' className='button button-primary'>{__( 'View Pricing Plan', 'parallax-section' )}</a>
					</p>
				</div>
			</div>
		</div>
	</>;
};

export default Blocks;
