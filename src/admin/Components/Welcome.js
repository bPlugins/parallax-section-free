import { Overview, GettingStarted, Changelog, Info } from '../../../../bpl-tools/Admin/Welcome';
// The page layout CSS (.heroRow two columns, .contentRow). Imported here on purpose: bpl-tools
// marks its index.js files side-effect free, so importing only the named parts above
// makes webpack skip Welcome/index.js and the style.scss it imports — which left the hero
// stacked full width, blowing up the banner. Import it directly so the two-column layout loads.
import '../../../../bpl-tools/Admin/Welcome/style.scss';
import BlocksCard from '../../../../bpl-tools/Admin/Blocks/Card';
import ProAds from './ProAds';

/**
 * Welcome page — the shared bPlugins V4 Welcome layout (hero + Getting Started,
 * Changelog/ProAds, help cards) with a "Blocks" card inserted below the hero so
 * users can see and toggle the plugin's blocks right from the welcome screen.
 */
const Welcome = (props) => {
	const { gettingStarted, pages, changelogsLimit, changelogsReadMoreLabel, allBlocks = [] } = props;
	const hasTabs = gettingStarted?.tabs?.length > 0;

	return (
		<div className="bPlDashboardWelcome">
			<div className={`heroRow ${hasTabs ? '' : 'singleCol'}`}>
				<Overview {...props} />

				{hasTabs && <GettingStarted {...gettingStarted} pages={pages} />}
			</div>

			{allBlocks.length > 0 && <BlocksCard {...props} cardTitle="Blocks" seeAllLink="#/blocks" />}

			<div className="contentRow">
				<Changelog {...props} limit={changelogsLimit} loadMoreLabel={changelogsReadMoreLabel} />

				<ProAds {...props} />
			</div>

			<Info {...props} />
		</div>
	);
};

export default Welcome;
