<?php

if (! defined('ABSPATH')) {
    exit;
}

if (! defined('PSB_FS_LITE_SLUG')) {
    define('PSB_FS_LITE_SLUG', 'bblocksdk');
}

if (! defined('PSB_FS_LITE_VERSION')) {
    define('PSB_FS_LITE_VERSION', '2.12.0'); // wordpress.org: a fixed version, never time().
}

if (! defined('PSB_FS_LITE_DIR')) {
    define('PSB_FS_LITE_DIR', plugin_dir_path(__FILE__));
}
