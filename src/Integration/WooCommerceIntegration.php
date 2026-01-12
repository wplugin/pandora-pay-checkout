<?php

namespace PandoraPay\Integration;

use Exception;
use PandoraPay\Api;

class WooCommerceIntegration
{

    private Api\Cart\Cart $cart;
    private $wpdb;
    private $woocommerce;

    public function __construct($wpdb, $woocommerce, $cart)
    {
        $this->wpdb = $wpdb;
        $this->woocommerce = $woocommerce;
        $this->cart = $cart;
    }

    // Método para criar um novo registro de carrinho e retornar o cart_key
    private function create_new_cart_session()
    {
        global $wpdb;

        $cart = $this->cart->getCartInfo();

        // Cria uma nova entrada para o carrinho
        $new_cart_entry = [
            'cart_key' => md5(date('Y-m-d H:i:s') . uniqid()),
            'cart_value' => json_encode($cart),
            'cart_source' => 'online',
            'cart_hash' => md5(date('Y-m-d H:i:s') . uniqid()),
            'cart_created_at' => date('Y-m-d H:i:s'),
            'cart_expires_at' => date('Y-m-d H:i:s', strtotime('+1 day'))
        ];

        // Insere o novo carrinho no banco de dados
        $result = $wpdb->insert($wpdb->prefix . 'carts', $new_cart_entry);

        // Armazena o cart_key na sessão
        WC()->session->set('cart_key', $new_cart_entry['cart_key']);

        // Retorna o cart_key
        return $new_cart_entry['cart_key'];
    }


    public function register_events(): WooCommerceIntegration
    {
        // Action para quando um item é adicionado ao carrinho
        add_action('woocommerce_add_to_cart', function ($cart_item_key, $product_id, $quantity, $variation_id, $variation, $cart_item_data) {
            global $wpdb;

            // Verifica se é a primeira vez que o item está sendo adicionado
            $cart_key = WC()->session->get('cart_key');
            $cart_key_on_database = $wpdb->get_var("SELECT cart_key FROM {$wpdb->prefix}carts WHERE cart_key = '{$cart_key}'") ?? false;
            if (!$cart_key || !$cart_key_on_database) {
                // Chama o método para criar uma nova sessão de carrinho
                $cart_key = $this->create_new_cart_session();
            }
            // Atualiza a entrada existente no banco de dados
            $result = $wpdb->update(
                $wpdb->prefix . 'carts',
                ['cart_value' => json_encode($this->cart->getCartInfo())],
                ['cart_key' => $cart_key]
            );// mostra o resultado
        }, 10, 6);

        // Action para quando a quantidade de um item é alterada
        add_action('woocommerce_after_cart_item_quantity_update', function ($cart_item_key, $quantity) {
            global $wpdb;
            $cart_key = WC()->session->get('cart_key');
            $cart_key_on_database = $wpdb->get_var("SELECT cart_key FROM {$wpdb->prefix}carts WHERE cart_key = '{$cart_key}'") ?? false;
            if (!$cart_key || !$cart_key_on_database) {
                // Chama o método para criar uma nova sessão de carrinho
                $cart_key = $this->create_new_cart_session();
            }

            $wpdb->update(
                $wpdb->prefix . 'carts',
                ['cart_value' => json_encode($this->cart->getCartInfo())],
                ['cart_key' => $cart_key]
            );
        }, 10, 2);

        // Action para quando um item é removido do carrinho
        add_action('woocommerce_cart_item_removed', function ($cart_item_key, $cart) {
            global $wpdb;
            $cart_key = WC()->session->get('cart_key');
            $cart_key_on_database = $wpdb->get_var("SELECT cart_key FROM {$wpdb->prefix}carts WHERE cart_key = '{$cart_key}'") ?? false;
            if (!$cart_key || !$cart_key_on_database) {
                // Chama o método para criar uma nova sessão de carrinho
                $cart_key = $this->create_new_cart_session();
            }

            $wpdb->update(
                $wpdb->prefix . 'carts',
                ['cart_value' => json_encode($this->cart->getCartInfo())],
                ['cart_key' => $cart_key]
            );
        }, 10, 2);

        // Action para quando um item removido é restaurado no carrinho
        add_action('woocommerce_cart_item_restored', function ($cart_item_key, $cart) {
            global $wpdb;
            $cart_key = WC()->session->get('cart_key');
            $cart_key_on_database = $wpdb->get_var("SELECT cart_key FROM {$wpdb->prefix}carts WHERE cart_key = '{$cart_key}'") ?? false;
            if (!$cart_key || !$cart_key_on_database) {
                // Chama o método para criar uma nova sessão de carrinho
                $cart_key = $this->create_new_cart_session();
            }

            $wpdb->update(
                $wpdb->prefix . 'carts',
                ['cart_value' => json_encode($this->cart->getCartInfo())],
                ['cart_key' => $cart_key]
            );
        }, 10, 2);

        // Action para quando o carrinho é atualizado
        add_action('woocommerce_cart_updated', function () {
            global $wpdb;
            $cart_key = WC()->session->get('cart_key');
            $cart_key_on_database = $wpdb->get_var("SELECT cart_key FROM {$wpdb->prefix}carts WHERE cart_key = '{$cart_key}'") ?? false;
            if (!$cart_key || !$cart_key_on_database) {
                // Chama o método para criar uma nova sessão de carrinho
                $cart_key = $this->create_new_cart_session();
            }

            $wpdb->update(
                $wpdb->prefix . 'carts',
                ['cart_value' => json_encode($this->cart->getCartInfo())],
                ['cart_key' => $cart_key]
            );
        });

        return $this;
    }

    public function setup_database(): WooCommerceIntegration
    {
        // action para disparar este depois que este plugin for ativado
        $table_name = $this->wpdb->prefix . 'carts';
        if ($this->wpdb->get_var("SHOW TABLES LIKE '$table_name'") != $table_name) {
            try {
                $charset_collate = $this->wpdb->get_charset_collate();
                $sql = "CREATE TABLE $table_name (
                        cart_id mediumint(9) NOT NULL AUTO_INCREMENT,
                        cart_key varchar(255) NOT NULL,
                        cart_value longtext NOT NULL,
                        cart_source varchar(255) NOT NULL,
                        cart_hash varchar(255) NOT NULL,
                        cart_created_at timestamp NOT NULL,
                        cart_expires_at timestamp NOT NULL,
                        PRIMARY KEY  (cart_id)
                    ) $charset_collate;";
                $this->wpdb->query($sql);
            } catch (Exception $e) {
                // registra no log de erro do servidor
                error_log($e->getMessage());
            }
        }
        return $this;
    }

    public function setup_hooks(): WooCommerceIntegration
    {
        //        add_filter('woocommerce_get_checkout_url', function($url) {
        add_filter('woocommerce_get_cart_url', function ($url) {

            // tenho que verificar se a chamada não é rest
            if (defined('REST_REQUEST') && REST_REQUEST) {
                return $url;
            }

            $provider_id = (int) $_ENV['PANDORAPAY_PROVIDER_ID'];
            $cart_key = WC()->session->get('cart_key');
            $redirect_url = get_site_url();
            $nonce = wp_create_nonce('wp_rest');

            $url_params = http_build_query([
                'provider_id' => $provider_id,
                'cart_key' => $cart_key,
                'redirect_url' => $redirect_url,
                'nonce' => $nonce
            ]);
            $base_url = $_ENV['PANDORAPAY_PANEL_URL'] ?? 'https://painel.pandorapay.com.br';
            return "{$base_url}/cart?{$url_params}";
        });
        return $this;
    }

    public function setup_api_endpoints(): WooCommerceIntegration
    {
        add_action('rest_api_init', function () {
            register_rest_route('checkout-pandora-pay/v1', '/ping', [
                'methods' => 'GET',
                'callback' => [$this, 'handle_ping_request'],
                'permission_callback' => '__return_true' // A API do WC já lida com a autenticação
            ]);
        });

        add_filter('rest_allowed_cors_headers', function ($allowed_headers) {
            $allowed_headers[] = 'nonce'; // Permite o cabeçalho 'nonce'
            return $allowed_headers;
        });

        return $this;
    }

    /**
     * Responde ao teste de conexão.
     */
    public function handle_ping_request(\WP_REST_Request $request): \WP_REST_Response
    {
        // Se o WooCommerce conseguiu autenticar a API key para chegar até aqui,
        // a conexão está funcionando.
        return new \WP_REST_Response([
            'status' => 'ok',
            'plugin_version' => '1.3.5'
        ], 200);
    }

}