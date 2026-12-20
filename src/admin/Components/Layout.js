import { __ } from '@wordpress/i18n';
import { Outlet, Link, useLocation } from 'react-router-dom';

import Header from '../../../../bpl-tools/Admin/Header';

const navigation = [
	{ name: __( 'Welcome', 'parallax-section' ), href: '/welcome' },
	{ name: __( 'Blocks', 'parallax-section' ), href: '/blocks' },
	{ name: __( 'Demos', 'parallax-section' ), href: '/demos' },
	{ name: __( 'Pricing', 'parallax-section' ), href: '/pricing' },
	{ name: __( 'Feature Comparison', 'parallax-section' ), href: '/feature-comparison' },
];

const Layout = (props) => {
	const location = useLocation();

	return <div className='bPlDashboard'>
		<Header {...props}>
			<nav className='bPlDashboardNav'>
				{navigation
					?.map((item, index) => <Link
						key={index}
						to={item.href}
						className={`navLink ${location.pathname === item.href ? 'active' : ''}`}
					>
						{item.name}
					</Link>)}
			</nav>
		</Header>

		<main className='bPlDashboardMain'>
			<Outlet />
		</main>
	</div>
}
export default Layout;