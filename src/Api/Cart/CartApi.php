<?php

namespace PandoraPay\Api\Cart;

use PandoraPay\Api;
use PandoraPay\Exception;
use WP_Error;
use WP_REST_Request;

class CartApi
{

    private Api\Cart\Cart $cart;
    private $wpdb;

    public function __construct(Api\Cart\Cart $cart, $wpdb = null)
    {
        $this->wpdb = $wpdb;
        $this->cart = $cart;
    }

    public function setup_api(): void
    {
        add_action('rest_api_init', function () {
            $cart_api_schema = 'checkout-pandora-pay/v1';
            register_rest_route($cart_api_schema, '/cart', [
                'methods' => 'POST',
                'callback' => [$this, 'createCart'],
                'permission_callback' => '__return_true'
            ]);
            register_rest_route($cart_api_schema, '/cart', [
                'methods' => 'GET',
                'callback' => [$this, 'getItems'],
                'permission_callback' => '__return_true'
            ]);
            register_rest_route($cart_api_schema, '/cart', [
                'methods' => 'DELETE',
                'callback' => [$this, 'deleteItems'],
                'permission_callback' => '__return_true'
            ]);
        });

    }

    public function createCart(WP_REST_Request $request)
    {
        // get json post body
        $data = $request->get_json_params();
        if (!function_exists('WC')) {
            throw new Exception('WooCommerce not loaded');
        } else {
            // essa função receberá um array com os itens do carrinho, juntamente com o cart_key do Woocommerce
            // se o cart_key não existir, o carrinho será criado na tabela carts
            $cart_key = $request->get_param('cart_key');
            if (!$cart_key) {
                // gerar um hash a partir da data
                $cart_key = md5(date('Y-m-d H:i:s'));
                $this->wpdb->prepare("INSERT INTO {$this->wpdb->prefix}carts (cart_key, cart_value, cart_source, cart_hash, cart_created_at, cart_expires_at) VALUES (%s, %s, %s, %s, %s, %s)", [
                    $cart_key,
                    json_encode($data),
                    'online',
                    md5($cart_key . json_encode($data)),
                    date('Y-m-d H:i:s'),
                    date('Y-m-d H:i:s', strtotime('+1 day'))
                ]);
            }
            return ['key' => $cart_key, 'items' => $this->cart->getItems($cart_key)];
        }
    }

    public function getItems(WP_REST_Request $request): WP_Error|array
    {
        // Ler parâmetros da URL usando o objeto $request
        $cart_key = $request->get_param('cart_key');
        $cart_id = $request->get_param('cart_id');

        // Verificar se pelo menos um parâmetro foi enviado
        if (empty($cart_key) && empty($cart_id)) {
            return new WP_Error('bad_request', 'cart_key ou cart_id é obrigatório', array('status' => 400));
        }

        // Preparar a consulta de forma segura
        if (!empty($cart_key)) {
            $where_clause = $this->wpdb->prepare("cart_key = %s", $cart_key);
        } else {
            $where_clause = $this->wpdb->prepare("cart_id = %s", $cart_id);
        }

        // consulta na tabela carts
        $cart = $this->wpdb->get_row("SELECT * FROM {$this->wpdb->prefix}carts WHERE {$where_clause}");

        if ($cart) {
            // O cart_value é um JSON. Decodifica para um array associativo (true).
            // A classe Cart.php (getCartInfo) já salva no formato {"items": [...]}
            return json_decode($cart->cart_value, true);
        } else {
            return new WP_Error('cart_not_found', 'Carrinho não encontrado', array('status' => 404));
        }
    }

}