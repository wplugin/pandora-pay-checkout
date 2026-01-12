<?php
/**
 * Plugin Name: Checkout Pandora Pay
 * Plugin URI:
 * Description: Plugin para adicionar o checkout da Pandora Pay em uma página
 * Version: 1.3.5
 */
require_once 'vendor/autoload.php';

add_filter('woocommerce_rest_check_permissions', function () {
    // verifica se o plugin pandora-pay esta instalado e ativo
    return class_exists('PandoraPay\Api\Cart\CartApi');
}, 10, 4);

add_action('init', function () {

    global $wpdb;
    global $woocommerce;

    $dotenv = \Dotenv\Dotenv::createImmutable(__DIR__);
    $dotenv->load();

    $cart = new \PandoraPay\Api\Cart\Cart($wpdb, $woocommerce);

    $integration = new \PandoraPay\Integration\WooCommerceIntegration($wpdb, $woocommerce, $cart);
    $integration
        ->setup_hooks()
        ->setup_database()
        ->register_events()
        ->setup_api_endpoints();

    $cart_api = new \PandoraPay\Api\Cart\CartApi($cart, $wpdb);
    $cart_api->setup_api();

    $payments = new PandoraPay\Api\Payments\Payments();
    $payments->setup_api();

});

