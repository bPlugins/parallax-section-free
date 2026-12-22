
import { linksFor, promoLinks } from '../promo/links';
import { gutenbergIcon, customizeIcon, shortcodeIcon, parallaxIcon, tiltCardIcon, parallaxTestimonialsIcon, parallaxCtaIcon, parallaxCubeIcon, parallaxSkillsIcon, parallaxLayersIcon, horizontalScrollIcon, cinematicRevealIcon, videoScrubIcon } from '../../utils/icons';

const slug = 'parallax-section';

const allDemosUrl = promoLinks.demo;

// Blocks in this plugin, shown on the Welcome "Blocks" card and the Blocks
// page. The core Parallax Section is required (always on); Parallax Layers can
// be switched off.
export const blocks = [
	{
		name: 'psb/parallax',
		title: 'Parallax Section',
		icon: parallaxIcon,
		demo: linksFor( 'parallax' ).demo,
		status: 'published',
		required: true,
	},
	{
		name: 'psb/parallax-layers',
		title: 'Parallax Layers',
		icon: parallaxLayersIcon,
		demo: linksFor( 'layers' ).demo,
		status: 'published',
	},
];

// Blocks in Parallax Section Pro, a separate plugin. Listed on the Blocks page
// for information only (name and live demo); none of their code is here.
export const proBlocks = [
	{
		name: 'psb/video-scrub',
		title: 'Video Scrub',
		icon: videoScrubIcon,
		demo: linksFor( 'videoScrub' ).demo,
	},
	{
		name: 'psb/cinematic-reveal',
		title: 'Cinematic Reveal',
		icon: cinematicRevealIcon,
		demo: linksFor( 'reveal' ).demo,
	},
	{
		name: 'psb/horizontal-scroll-parallax',
		title: 'Horizontal Scroll Parallax',
		icon: horizontalScrollIcon,
		demo: linksFor( 'hscroll' ).demo,
	},
	{
		name: 'psb/tilt-card',
		title: 'Parallax Tilt Card',
		icon: tiltCardIcon,
		demo: linksFor( 'tilt' ).demo,
	},
	{
		name: 'psb/parallax-testimonials',
		title: 'Parallax Testimonials',
		icon: parallaxTestimonialsIcon,
		demo: linksFor( 'testi' ).demo,
	},
	{
		name: 'psb/parallax-cta',
		title: 'Parallax CTA',
		icon: parallaxCtaIcon,
		demo: linksFor( 'cta' ).demo,
	},
	{
		name: 'psb/parallax-cube',
		title: 'Parallax Cube',
		icon: parallaxCubeIcon,
		demo: linksFor( 'cube' ).demo,
	},
	{
		name: 'psb/parallax-skills',
		title: 'Parallax Skills Cloud',
		icon: parallaxSkillsIcon,
		demo: linksFor( 'skills' ).demo,
	},
];

export const dashboardInfo = (info) => {
	const { version, nonce, adminUrl, pluginUrl = '', disabledBlocks, disabledBlocksNonce } = info;

	return {
    name: 'Parallax Section Block',
    displayName: 'Parallax Section Block - Add Parallax Scrolling Effects to Sections.',
    description:
      "The parallax effect is a modern web design technique where the background element scrolls slower than the foreground content. The parallax effect can be used on landing pages, long-form content, sales pages, or the homepage of a business website. It is a great way to highlight different sections on a lengthy page. You can easily create a parallax section with this plugin.",
    slug,
    version,
    displayOurPlugins: true,
    allBlocks: blocks,
    adminUrl,
    disabledBlocks: disabledBlocks || [],
    disabledBlocksNonce,
    keywordsLabel: "Effects",
    keywords: ["Parallax Scroll", "Parallax Layers", "Smooth Motion", "Shortcode"],
    gettingStarted: {
      tabs: [
        {
          key: "gutenberg",
          label: "Gutenberg",
          icon: gutenbergIcon,
          steps: [
            { num: 1, title: "Open the Block Editor", body: "Edit any post or page where you want to add a parallax section." },
            { num: 2, title: "Insert the Parallax Section", body: "Click <strong>+</strong> (Add block), search for <code>Parallax Section</code>, and insert it." },
            { num: 3, title: "Set Background & Scroll", body: "Add a background image, gradient or colour and tune the scroll speed from the sidebar — every change previews live." },
          ],
        },
        {
          key: "shortcode",
          label: "Shortcode",
          icon: shortcodeIcon,
          steps: [
            { num: 1, title: "Create a Parallax Section", body: "Go to <strong>Parallax Section → Add New</strong> to build a reusable section.", link: { url: `${adminUrl}post-new.php?post_type=parallax-section`, label: "Add New" } },
            { num: 2, title: "Configure & Publish", body: "Set the background, effect, and content, then <strong>Publish</strong>." },
            { num: 3, title: "Copy the Shortcode", body: "Copy it from the bar above the block, or the <strong>Shortcode</strong> column in <strong>All Parallax Sections</strong> (e.g. <code>[parallax_section id=\"123\"]</code>).", link: { url: `${adminUrl}edit.php?post_type=parallax-section`, label: "All Parallax Sections" } },
            { num: 4, title: "Paste Anywhere", body: "Drop the shortcode into any post, page, widget, or page builder layout." },
          ],
        },
        {
          key: "effects",
          label: "Effects & Styling",
          icon: customizeIcon,
          steps: [
            { num: 1, title: "Set the Background", body: "Pick an image, gradient or colour for the section background in the Style tab." },
            { num: 2, title: "Tune the Motion", body: "Set the scroll speed and turn smooth motion on or off, then adjust height, padding and content alignment." },
            { num: 3, title: "Make It Responsive", body: "Adjust desktop, tablet, and mobile behavior so the effect looks great on every screen." },
          ],
        },
      ],
    },
    media: {
      // Bundled in public/images/: the dashboard loads no images from other servers.
      logo: `${pluginUrl}public/images/icon-128x128.png`,
      // Animated illustration: add the block in Gutenberg, or paste the shortcode anywhere.
      thumbnail: `${pluginUrl}public/images/how-to-use.svg`,
      // video: "https://www.youtube.com/watch?v=milYZrqLJsE",
      // isYoutube: false,
    },
    pages: {
      org: `https://wordpress.org/plugins/${slug}/`,
      landing: allDemosUrl,
      docs: `https://bplugins.com/docs/${slug}/`,
      pricing: `https://bplugins.com/products/${slug}/pricing`,
    },
    freemius: {
      product_id: 19833,
      plan_id: 32907,
      public_key: "pk_b230abfa498765ac9fd6a75cdfde2",
    },
    changelogsLimit: 5,
    changelogsReadMoreLabel: "View Full Changelog",
    changelogs: [
      {
        version: "2.6.1",
        type: "update",
        list: [
          "Fixed: the site no longer stops with a fatal error when an older copy of Parallax Section (free or Pro) is still active next to this version",
          "Fixed: a section saved with the Leaf theme (Pro) now has a light green background in the free plugin, so its dark text stays readable",
          "Removed: the Black Friday deal page, the offer card and the Plugins-page sale link (the sale has ended)",
          "Security: section style values are checked before they go into the page (a wrong value is drawn with the default)",
          "Improved: each section's styles are added through WordPress' own stylesheet loading instead of a style tag inside the section; sections look the same",
          "Security: the [parallax_section] shortcode now shows only Parallax Section blocks",
          "Improved: the Pricing and Feature Comparison pages use data included in the plugin; the dashboard contacts no server",
          "Improved: the usage-data opt-in loads its files only where needed and never deactivates another plugin",
          "Fixed: the dashboard \"Start Now\" button now works on sites installed in a sub-folder",
          "Fixed: the welcome banner on the plugin dashboard no longer appears oversized",
          "Fixed: a PHP 8.2 notice from the usage-data opt-in",
          "Removed: unused files and old translation files (translations come from translate.wordpress.org)",
          "Changed: the plugin download now holds only the compiled plugin; the source code (with build steps) is public on GitHub, tagged for each release (see the Source code section)",
          "Changed: a new default background photo (a misty mountain view, public domain); sections that use your own image are not affected",
        ],
      },
      {
        version: "2.6.0",
        type: "update",
        list: [
          "Parallax Section Pro is now a separate plugin; this free plugin holds only the free blocks. Saved content keeps working, and with Pro active everything works as before",
          "A section saved with a Pro theme now shows as a normal parallax section on free sites",
          "The default background image now ships with the plugin (no image is loaded from another site)",
          "Security: block settings are cleaned before they go into the page's CSS",
          "Fix: background images whose file name has spaces or brackets now show",
        ],
      },
      {
        version: "2.5.1",
        type: "new",
        list: [
          "New: Black Friday deal page under Parallax Section (free sites only, while the sale runs) with live sale prices, a countdown and checkout with the coupon applied",
          "The dashboard offer card and the Plugins-page link now open the deal page; the sale runs until 7 December 2026",
        ],
      },
      {
        version: "2.5.0",
        type: "update",
        list: [
          "New Pro block: Video Scrub — the section pins and scrolling plays your video forward and back, Apple style, with text steps timed to moments of the film",
          "Five designed scenes with real footage: Keynote, Odyssey, Atelier Split, Chroma and Night Drive",
          "Smooth with any video: scrolling forward plays the film at your scroll speed, so even phone or stock clips run fluidly",
          "Steps with auto or manual timing, five step effects, progress line or chapters rail, counter and scroll hint",
          "Fast pages: the poster loads first and the video only when the section comes near; phones can scrub, autoplay or show the poster; respects reduced motion",
        ],
      },
      {
        version: "2.4.1",
        type: "update",
        list: [
          "Fixed: the Particle and Leaf effects now keep their text in view on long pages and when a page has more than one Particle section (Pro)",
          "Fixed: Parallax Cube autoplay no longer stops whenever the mouse is anywhere over the section; it pauses only while you point at the cube or its controls (Pro)",
          "Fixed: in the Parallax Testimonials Coverflow Deck style, the front card now shows the card background you choose instead of always turning dark navy (Pro)",
          "Fixed: Parallax Section no longer removes icons and other SVG graphics (social icons, icon blocks) from the content inside it",
          "Fixed: Parallax Section effects now match the editor — the same height and the same spacing between blocks on the live page; the vertical alignment buttons now work for every effect",
          "Fixed: a Parallax Section speed of 0 now keeps the background still, as the setting says",
          "Fixed: the Particle and Leaf effects now respect the visitor's \"reduce motion\" setting, and the Particle effect pauses while it is off screen (Pro)",
          "Fixed: long text in the Leaf effect is no longer cut off on phones (Pro)",
          "Fixed: the Default effect's background no longer spills out of the section while the page loads",
          "Fixed: Parallax Section effects now start even when a caching plugin delays the page's scripts",
          "Fixed: the Blur effect now lines up correctly when content above it loads late (Pro)",
          "Improved: the Particle cube position settings are now called \"Distance from top\" and \"Distance from right\", and the phone values apply on all phone sizes (Pro)",
          "Fixed: Parallax Layers now spaces its layers on the live page exactly as in the editor — by the \"Gap between layers\" setting, without extra theme margins",
          "Fixed: Parallax Cube's Mouse scroll pin now stays pinned on themes that hide page overflow (Pro)",
          "Fixed: in the editor, the Parallax Cube face you are previewing no longer loses its place when you add or remove that face's image (Pro)",
          "Fixed: Parallax Testimonials' Mouse scroll pin now stays pinned on themes that hide page overflow (Pro)",
          "Fixed: Parallax Testimonials autoplay now pauses only while you point at a card or the controls, not anywhere across the section's content area (Pro)",
          "Fixed: in the Parallax Tilt Card Split Media style on phones, the scrolling card image no longer shows its edge (Pro)",
          "Fixed: in the editor, changing a Parallax Tilt Card's alignment no longer makes its scrolling images show their edges (Pro)",
          "Fixed: in the editor, changing a Parallax CTA's section padding now also limits how far its content floats, so the band never drifts past the section edge (Pro)",
          "Fixed: in the Parallax Skills Cloud Magnetic Tag Wall style, tags pulled toward the pointer no longer slide on top of each other (Pro)",
          "Fixed: in the editor, changing Horizontal Scroll Parallax's direction, mobile mode, background text style or card height no longer switches off the Focus / 3D Tilt card preview (Pro)",
          "Fixed: better compatibility with themes and other plugins — the Parallax Section styles no longer use a shared \"fadeIn\" animation name or change every dashicon on the page, and the Particle / Leaf effects no longer repeat the same HTML id when a page has more than one (Pro)",
        ],
      },
      {
        version: "2.4.0",
        type: "update",
        list: [
          "New Pro block: Cinematic Reveal — the section pins and your image or video grows to full screen as visitors scroll",
          "Five styles: Card to Fullscreen, Text Mask (zoom through a giant word), Circle Portal, Shutter and Window Gallery",
          "Intro text before the reveal, and a headline with a button on the full-screen media; the button has its own typography, colours, hover colours, padding and radius",
          "Scroll distance, hold, media zoom, focal point, end frame and smooth motion; plays the same in the editor as on the live page",
          "Mobile: full reveal or a simple, still layout on phones; respects the reduced-motion setting",
          "Fixed: pinned sections (Horizontal Scroll Parallax, Cinematic Reveal) now stay pinned on themes that hide page overflow",
          "Fixed: a JavaScript error on the plugin's Account page",
          "Updated: Freemius SDK to 2.13.5",
        ],
      },
      {
        version: "2.3.0",
        type: "update",
        list: [
          "New Pro block: Horizontal Scroll Parallax — the section pins while you scroll down and its cards slide sideways",
          "Four ready-made styles: Showcase, Timeline (line fills as you scroll), Gallery and Story (background colour changes per card)",
          "Card effects: Focus, 3D Tilt and Reveal, plus image depth parallax, card numbers and a moving background headline",
          "Navigation: numbers or dots, arrows, progress bar or counter, drag to scroll, keyboard arrows and snap to card",
          "Layout controls per device: card width and height, gap, side space, radius, card overlay, section padding and margin",
          "Mobile: keep pinning, swipe the row, or stack the cards; respects the reduced-motion setting",
        ],
      },
      {
        version: "2.2.0",
        type: "update",
        list: [
          "New free block: Parallax Layers — put any blocks inside and each one moves at its own depth as you scroll, with per-layer speed, direction and fade",
          "New: \"Smooth motion\" option for the Parallax Section block — effects glide toward the scroll position instead of jumping (on by default)",
          "New: Parallax Layers can be used in shortcodes on every site via the \"Section Block\" picker",
          "Improved: Leaf effect leaves now turn as you scroll, without jitter (Pro)",
          "Improved: animated \"how to use\" guide on the dashboard",
          "Fixed: a JavaScript error for site visitors on pages with the Parallax Section block",
        ],
      },
      {
        version: "2.1.1",
        type: "update",
        list: [
          "Updated: live demo links for every section, and a watch-video link for each Pro section",
        ],
      },
      {
        version: "2.1.0",
        type: "update",
        list: [
          "New Pro sections: Parallax Tilt Card, Testimonials, CTA, Cube and Skills Cloud — each with multiple style presets and tabbed General / Style settings",
          "New: \"Mouse scroll\" pin mode for Testimonials and Cube — the section sticks while scrolling moves through the cards or turns the cube face by face (Pro)",
          "New: scroll parallax depth for Tilt Card, CTA, Cube and Skills Cloud, plus a floating effect for the Cube (Pro)",
          "New: use any Pro section in a Parallax Section shortcode via the new \"Section Block\" picker (Pro)",
          "New Scroll Zoom effect for the Parallax Section block (Pro)",
          "Improved: parallax effects now play while editing in the block editor",
          "Improved: section background images cover the section and stay in place on pinned sections",
          "Improved: new default background image, refreshed block icons, and the Demos page now shows this plugin's demos",
          "Accessibility: keyboard navigation, ARIA roles and live regions, and prefers-reduced-motion support across all sections",
          "Performance: throttled, passive scroll handling on every effect",
          "Security: all user links are scheme-validated before output",
        ],
      },
      {
        version: "2.0.4",
        type: "update",
        list: ["Freemius SDK and Admin Dashboard Updated"],
      },
      {
        version: "2.0.3",
        type: "update",
        list: ["Admin Dashboard Updated"],
      },
      {
        version: "2.0.2",
        type: "update",
        list: ["Black Friday Sale Link Added"],
      },
      {
        version: "2.0.1",
        type: "update",
        list: ["Update Freemius Lite SDK"],
      },
      {
        version: "2.0.0",
        type: "update",
        list: ["5 new themes (now in Parallax Section Pro)"],
      },
      {
        version: "1.0.9",
        type: "fix",
        list: ["Fix Iframe issue"],
      },
      {
        version: "1.0.8",
        type: "fix",
        list: ["Fix issue"],
      },
      {
        version: " 1.0.7",
        type: "fix",
        list: ["Initial height"],
      },
    ],
    proFeatures: [
      "Video Scrub — scroll plays your video forward and back, Apple style, with timed text steps (5 designed scenes)",
      "Cinematic Reveal — your image or video opens to full screen from a card, circle, giant text, shutter or collage",
      "Horizontal Scroll Parallax — Showcase, Timeline, Gallery and Story styles with drag, navigation and 3D effects",
      "Parallax Tilt Card, Cube, Testimonials, CTA and Skills Cloud sections",
      "Blur, Sticky, Particle, Leaf and Scroll Zoom themes for the Parallax Section block",
      "Use any Pro section in a shortcode",
    ],
    startButton: {
      label: "Start Now",
      // Built from admin_url() (passed in from PHP), so it also works on sub-folder installs and multisite.
      url: `${adminUrl}post-new.php?post_type=page&title=${encodeURIComponent('Parallax Section Block')}&content=${encodeURIComponent('<!-- wp:psb/parallax /-->')}&nonce=${encodeURIComponent(nonce)}`,
    },
  };
}

// Dashboard "Demos" page (src/admin/Components/Demos.js): one live demo per
// block. Each card opens the demo on sectionswp.com in a new tab; nothing from
// another site is framed inside wp-admin. Per-block URLs live in
// src/admin/promo/links.js.
export const demoInfo = {
	allInOneLink: promoLinks.demo,
	demos: [
		...blocks.map( ( { name, title, icon, demo } ) => ( { name, title, icon, url: demo } ) ),
		...proBlocks.map( ( { name, title, icon, demo } ) => ( { name, title, icon, url: demo, isPro: true } ) ),
	],
};

export const pricingInfo = () => ( {
  pluginId: 19833,
  planId: 32907,
  licenses: [1, 3, null],
  button: {
    label: "Buy Now ➜",
  },
  featured: {
    selected: 3, // choose from licenses item
  },
} );
