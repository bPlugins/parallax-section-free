<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }
$this_sdk_version = '2.12.0';

if (!class_exists('PSB_BPluginsFSLite')) {
    require_once(dirname(__FILE__) . '/require.php');

    class PSB_BPluginsFSLite
    {

        protected $file = null;
        public $prefix = '';
        protected $config =  null;
        protected $__FILE__ = __FILE__;
        private $lc = null;

        function __construct($config = [])
        {
            $this->__FILE__ = $config['__FILE__'];
            $this->config = (object) $config;
            $this->prefix = $this->config->prefix ?? $this->config->slug;

            if (\is_admin()) {
                new PSB_FSActivate($this->config, $this->__FILE__);
            }
        }

        public function can_use_premium_feature()
        {
            return $this->is_premium();
        }

        public function is_premium()
        {
            return $this->lc->isPipe ?? false;
        }

        public function uninstall_plugin()
        {
            deactivate_plugins(plugin_basename($this->__FILE__));
        }

        /**
         * Parallax Section Pro calls ps_fs()->set_basename( true, __FILE__ ) when this free
         * plugin was loaded first and its ps_fs() is the one in use. Pro is the full plugin,
         * so this free plugin steps aside: it deactivates ITSELF (its own folder/file) and
         * Pro runs from the next page load. It never deactivates any other plugin
         * (wordpress.org: older copies also deactivated Pro, by a hard-coded path).
         */
        public function set_basename($is_premium = false, $__FILE__ = '')
        {
            if (!$is_premium) {
                return;
            }
            if (!function_exists('deactivate_plugins')) {
                require_once ABSPATH . 'wp-admin/includes/plugin.php';
            }
            deactivate_plugins(plugin_basename($this->__FILE__), true);
        }

        function can_use_premium_code()
        {
            return $this->is_premium();
        }

        function can_use_premium_code__premium_only()
        {
            return $this->is_premium();
        }

        function is__premium_only()
        {
            return $this->is_premium();
        }

    }
}


if (!function_exists('psb_fs_lite_dynamic_init')) {
    function psb_fs_lite_dynamic_init($module)
    {
        try {
            if (function_exists('fs_dynamic_init')) {
                return fs_dynamic_init($module);
            }

            $caller = debug_backtrace();

            if( !isset( $module['__FILE__'] ) && empty( $module['__FILE__'] ) ){
                if (isset($caller[0]['file'])) {
                    $module['__FILE__'] = $caller[0]['file'];
                }

                if (!isset($module['__FILE__'])) {
                    throw new Error("No __FILE__");
                }
            }

            $fs = new PSB_BPluginsFSLite($module);
            return $fs;
        } catch (\Throwable $th) {
            // Re-throw the error itself (throwing its message string is a fatal error on PHP 7+).
            throw $th;
        }
    }
}
