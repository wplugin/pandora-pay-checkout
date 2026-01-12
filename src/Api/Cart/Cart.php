<?php

namespace PandoraPay\Api\Cart;

use PandoraPay\Exception;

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

    public function getCartInfo(): array
    {
        $cart_items = WC()->cart->get_cart();
        $complete_cart_data = [
            'items' => []
        ];

        foreach ($cart_items as $cart_item_key => $cart_item) {
            $product = $cart_item['data'];
            $product_id = $product->get_id();
            $quantity = $cart_item['quantity'];
            $price = $product->get_price();
            $name = $product->get_name();
            $description = $product->get_description();
            $short_description = $product->get_short_description();
            $sku = $product->get_sku();
            $permalink = get_permalink($product_id);
            $images = [];

            // Get product images
            $attachment_ids = $product->get_gallery_image_ids();
            foreach ($attachment_ids as $attachment_id) {
                $images[] = [
                    'src' => wp_get_attachment_url($attachment_id),
                    'thumbnail' => wp_get_attachment_image_src($attachment_id, 'thumbnail')[0],
                    'srcset' => wp_get_attachment_image_srcset($attachment_id),
                    'sizes' => wp_get_attachment_image_sizes($attachment_id),
                    'name' => get_post_meta($attachment_id, '_wp_attachment_image_alt', true),
                    'alt' => get_post_meta($attachment_id, '_wp_attachment_image_alt', true)
                ];
            }

            // Add main image
            $main_image_id = $product->get_image_id();
            if ($main_image_id) {
                $images[] = [
                    'src' => wp_get_attachment_url($main_image_id),
                    'thumbnail' => wp_get_attachment_image_src($main_image_id, 'thumbnail')[0],
                    'srcset' => wp_get_attachment_image_srcset($main_image_id),
                    'sizes' => wp_get_attachment_image_sizes($main_image_id),
                    'name' => get_post_meta($main_image_id, '_wp_attachment_image_alt', true),
                    'alt' => get_post_meta($main_image_id, '_wp_attachment_image_alt', true)
                ];
            }

            $complete_cart_data['items'][] = [
                'key' => $cart_item_key,
                'id' => $product_id,
                'type' => $product->get_type(),
                'quantity' => $quantity,
                'name' => $name,
                'short_description' => $short_description,
                'description' => $description,
                'sku' => $sku,
                'permalink' => $permalink,
                'images' => $images,
                'price' => $price,
                'prices' => [
                    'price' => strval($product->get_price() * 100),
                    'regular_price' => strval($product->get_regular_price() * 100),
                    'sale_price' => strval(empty($product->get_sale_price()) ? $product->get_price() * 100 : $product->get_sale_price() * 100),
                    'price_range' => null,
                    'currency_code' => get_woocommerce_currency(),
                    'currency_symbol' => get_woocommerce_currency_symbol(),
                    'currency_minor_unit' => 2,
                    'currency_decimal_separator' => wc_get_price_decimal_separator(),
                    'currency_thousand_separator' => wc_get_price_thousand_separator(),
                    'currency_prefix' => get_woocommerce_currency_symbol() . ' ',
                    'currency_suffix' => ''
                ],
                'totals' => [
                    'line_subtotal' => $cart_item['line_subtotal'],
                    'line_subtotal_tax' => $cart_item['line_subtotal_tax'],
                    'line_total' => $cart_item['line_total']
                ]
            ];
        }

        return $complete_cart_data;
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
            if ($this->woocommerce->cart === null) {
                throw new Exception('Cart not found');
            }
            $cart_items = $this->woocommerce->cart->get_cart();
        } catch (\Exception $exception) {
            // got to carts table
            $carts = $this->wpdb->query("SELECT * FROM `{$this->wpdb->prefix}carts`");
            $carts = array_filter($carts, function ($cart) use ($cart_key) {
                return $cart->cart_id === $cart_key;
            });
            if (sizeof($carts) > 0) {
                $cart_items = json_decode($carts[0]->cart_value);
            }
        }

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