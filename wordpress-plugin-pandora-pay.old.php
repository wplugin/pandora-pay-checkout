<?php
/**
 * Plugin Name: Checkout Pandora Pay
 * Plugin URI:
 * Description: Plugin para adicionar o checkout da Pandora Pay em uma página
 * Version: 1.2.0
 */

require_once 'vendor/autoload.php';

add_filter('woocommerce_rest_check_permissions', function() {
    // verifica se o plugin pandora-pay esta instalado e ativo
    return class_exists('CartApi');
}, 10, 4);

add_action('init', function () {

global $wpdb;
global $woocommerce;

$cart = new Cart($wpdb, $woocommerce);

$integration = new WooCommerceIntegration($wpdb, $woocommerce, $cart);
$integration
    ->setup_database()
    ->setup_cart();

$cart_api = new CartApi($cart, $wpdb);
$cart_api
    ->setup_api();

$frontend = new FrontendShortcode();
$frontend
    ->setup_scripts_and_styles()
    ->setup_shortcodes();

$payments = new PandoraPay\Backend\Api\Payments();
$payments->setup_api();

});

class Cart
{

    private $wpdb;
    private $woocommerce;

    /**
     * @param $woocommerce
     */
    public function __construct($wpdb, $woocommerce)
    {
        $this->wpdb = $wpdb;
        $this->woocommerce = $woocommerce;
    }

    public function getCartKey(): string
    {
        try {
            // var_dump($this->woocommerce->cart);
            // return $this->woocommerce->cart->get_cart_key();
            return '';
        } catch (\Exception $exception) {
            return '';
        }
    }

    public function getItems($cart_key = null): array
    {
        $cart_items = [];
        try {
            $cart_items = $this->woocommerce->cart->get_cart();
        } catch (\Exception $exception) {
            // got to carts table
            $carts = $this->wpdb->query("SELECT * FROM `{$this->wpdb->prefix}carts`");
            $carts = array_filter($carts, function ($cart) use ($cart_key) {
                return $cart->key === $cart_key;
            });
            if (sizeof($carts) > 0) {
                $cart_items = json_decode($carts[0]->cart_value);
            }
        }

//        echo '<pre>';
//        print_r($cart_items);
//        echo '</pre>';
//        exit;

        $items = array();
        foreach ($cart_items as $item) {
            $product = wc_get_product($item['product_id']);
            // verifica se o product tem imagem, se não carrega a imagem padrão
            $image = wp_get_attachment_image_src($product->get_image_id(), 'full');
            if ($image) {
                $image = $image[0];
            } else {
                $image = wc_placeholder_img_src();
            }
            $items[] = array(
                'id' => $item['product_id'],
                'name' => $product->get_name(),
                'price' => $product->get_price(),
                'quantity' => $item['quantity'],
                'image' => $image
            );
        }
        return $items;
    }

}

class CartApi
{

    private Cart $cart;
    private $wpdb;

    /**
     * @param Cart $cart
     */
    public function __construct(Cart $cart, $wpdb = null)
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

    public function getItems(): WP_Error|array
    {
        if (!function_exists('WC')) {
            return new WP_Error('woocommerce_not_loaded', 'WooCommerce not loaded', array('status' => 500));
        } else {
            return $this->cart->getItems();
        }
    }

}

class WooCommerceIntegration
{

    private Cart $cart;
    private $wpdb;
    private $woocommerce;

    public function __construct($wpdb, $woocommerce, $cart)
    {
        $this->wpdb = $wpdb;
        $this->woocommerce = $woocommerce;
        $this->cart = $cart;
    }

    public function setup_cart(): WooCommerceIntegration
    {
        add_action('wp_enqueue_scripts', function () {
            // carregar os scripts responsáveis pelo carrinho
            $cart_items = $this->cart->getItems();
            $cart_key = $this->cart->getCartKey();
            $cart_key_already_in_database = $this->wpdb->get_var("SELECT cart_key FROM {$this->wpdb->prefix}carts WHERE cart_key = '{$cart_key}'") ?? false;
            if (!empty($cart_items)) {
                wp_localize_script('checkout-pandora-pay', 'apiGlobal', [
                    'wc_base_url' => rest_url('wc'),
                    'base_url' => rest_url('checkout-pandora-pay'),
                    'pandora_pay_endpoint' => rest_url() . 'checkout-pandora-pay/v1',
                    'cart_endpoint' => rest_url() . 'checkout-pandora-pay/v1/cart',
                    'payments_endpoint' => rest_url() . 'checkout-pandora-pay/v1/payments',
                    'api_key' => base64_encode(WOOCOMMERCE_CONSUMER_KEY . ':' . WOOCOMMERCE_CONSUMER_SECRET),
                    'consumer_key' => WOOCOMMERCE_CONSUMER_KEY,
                    'mercadopago_access_token' => MERCADOPAGO_ACCESS_TOKEN,
                    'mercadopago_public_token' => MERCADOPAGO_PUBLIC_TOKEN,
                    'nonce_rest' => wp_create_nonce('wp_rest'),
                    'nonce_wc' => wp_create_nonce('wc_store_api'),
                ]);
                wp_localize_script('checkout-pandora-pay', 'cartKey', [
                    'key' => $this->cart->getCartKey(),
                    'already_in_database' => $cart_key_already_in_database
                ]);
                wp_localize_script('checkout-pandora-pay', 'utilGlobal', [
                    'default_image' => get_site_url() . '/wp-content/uploads/woocommerce-placeholder-324x324.png'
                ]);
            }
        }, 11, 0);
        return $this;
    }

    public function setup_database(): WooCommerceIntegration
    {
        // action para disparar este depois que este plugin for ativado
        register_activation_hook(__FILE__, function () {

            // var_dump('activate');
//            throw new Exception('teste');

            $table_name = $this->wpdb->prefix . 'carts';
            if ($this->wpdb->get_var("SHOW TABLES LIKE '$table_name'") != $table_name) {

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
            }
        });
        return $this;
    }

//    public function setup_apis(): WooCommerceIntegration
//    {
//        add_action('rest_api_init', function () {
//            (new CartApi($this->cart))->setup_api();
//        });
//        return $this;
//    }

}

class FrontendShortcode
{

    public function __construct()
    {
//        var_dump('FrontendShortcode');
//        $this->setup_scripts_and_styles();
//        $this->setup_shortcodes();
    }


    public function setup_scripts_and_styles(): FrontendShortcode
    {
        add_action('wp_enqueue_scripts', function () {
            // devo encontrar o script com prefixo index, pois ele é gerado com um hash
            $script = $this->find_file_with_prefix('main', 'js');
	        wp_enqueue_script('checkout-pandora-pay', plugins_url('dist/assets/' . $script, __FILE__), array(), null, true);
            // styles
            $style = $this->find_file_with_prefix('main', 'css');
            wp_enqueue_style('checkout-pandora-pay', plugins_url('dist/assets/' . $style, __FILE__));
        }, 10, 0);
        return $this;
    }

    public function setup_shortcodes(): FrontendShortcode
    {
        add_shortcode('checkout-pandora-pay', function ($atts) {
            ob_start();
            ?>
            <div id="checkout-pandora-pay"></div>
            <?php
            return ob_get_clean();
        });
        return $this;
    }

    private function find_file_with_prefix($prefix, $extension)
    {
        $dist_dir = plugin_dir_path(__FILE__) . 'dist/assets';
	    $files = scandir($dist_dir);
	    $file = null;
        foreach ($files as $f) {
            if (strpos($f, $prefix) !== false && strpos($f, $extension) !== false) {
                $file = $f;
                break;
            }
        }
        return $file;
    }

}
