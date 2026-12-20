import { __ } from '@wordpress/i18n';

import './post.scss';

// Copy the shortcode when its field in the list table is clicked.
const copyShortcode = (box) => {
	const input = box.querySelector('input');
	const tooltip = box.querySelector('.tooltip');

	if (!input || !tooltip) return;

	const setTooltip = (text) => {
		tooltip.textContent = text;
	};

	const reset = () => {
		setTimeout(() => {
			setTooltip(__('Copy To Clipboard', 'parallax-section'));
		}, 1500);
	};

	const onSuccess = () => {
		setTooltip(__('Copied Successfully!', 'parallax-section'));
		reset();
	};

	const onFailure = () => {
		setTooltip(__('Copy failed — please copy manually.', 'parallax-section'));
		reset();
	};

	if (navigator.clipboard?.writeText) {
		navigator.clipboard.writeText(input.value).then(onSuccess, onFailure);
		return;
	}

	// Fallback for older browsers without the Clipboard API.
	input.select();
	input.setSelectionRange(0, input.value.length);
	try {
		const ok = document.execCommand('copy');
		ok ? onSuccess() : onFailure();
	} catch (e) {
		onFailure();
	}
};

document.addEventListener('click', (e) => {
	const box = e.target.closest?.('.psbAdminShortcode');
	if (box && e.target.matches('input')) {
		copyShortcode(box);
	}
});
