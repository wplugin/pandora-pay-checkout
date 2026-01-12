<?php

namespace PandoraPay\Api\Payments;

use Illuminate\Support\Collection;
use PandoraPay\Backend\Api\MercadoPago;
use WP_REST_Request;

class Payments
{
    public function __construct()
    {
//        SDK::setAccessToken(MERCADOPAGO_ACCESS_TOKEN);
    }

    public function setup_api(): void
    {
        add_action('rest_api_init', function() {

            $cart_api_schema = 'checkout-pandora-pay/v1';
            register_rest_route($cart_api_schema, '/create_order', array(
                'methods' => 'POST',
                'callback' => array($this, 'create_order'),
                'permission_callback' => '__return_true'
            ));
            register_rest_route($cart_api_schema, '/payments/status/(?P<payment_id>\w+)', array(
                'methods' => 'GET',
                'callback' => array($this, 'verificar_status_pagamento'),
                'permission_callback' => '__return_true'
            ));
        });
    }

    public function verificar_status_pagamento(WP_REST_Request $request): void {
        $payment_id = $request->get_param('payment_id');
        $payment = \MercadoPago\Payment::find_by_id($payment_id);

        if ($payment) {
            // verifica se status do pagamento é aprovado
            if($payment->status == 'approved') {
                // atualiza o status da ordem de compra
                $order_id = $_POST['order_id'];
                $order = wc_get_order($order_id);
                $order->update_status('completed', 'Payment completed');
            }
            wp_send_json_success([
                'status' => $payment->status,
                'status_detail' => $payment->status_detail
            ]);
        } else {
            wp_send_json_error(['message' => 'Payment not found']);
        }
    }
    
    public function create_order(WP_REST_Request $request): void {
        // o body da requisição está no padrão que o endpoint wp-json/wc/v3/orders aceita
		$body_request = $request->get_json_params();
	    //create order to woocommerce
	    $order = wc_create_order();
		// payment
	    $order->set_payment_method($body_request['payment_method']);
		// payment_method_title
	    $order->set_payment_method_title($body_request['payment_method_title']);
		// set_paid
	    // $order->set_paid($body_request['set_paid']);
		// shipping_items
	    $shipping_items = $body_request['shipping_lines'];
	    foreach($shipping_items as $shipping_item) {
			$order->add_shipping($shipping_item);
		}
		// billing
	    $order->set_address($body_request['billing'], 'billing');
	    // shipping
	    $order->set_address($body_request['shipping'], 'shipping');
		// line_items
	    $items = $body_request['line_items'];
	    foreach($items as $item) {
            $product = wc_get_product($item['product_id']);
            $order->add_product($product, $item['quantity']);
        }
		// inclua cpf ou cnpj
	    // estão dentro de um array meta_data
	    $meta = (new Collection($body_request['billing']['meta_data']));
	    $meta->each(function($meta_data) use ($order) {
			$order->add_meta_data($meta_data['key'], $meta_data['value']);
	    });
		// calculate totals
        $total = $order->calculate_totals();
		// save order
	    $order->save();
		// return order_id
        $order_id = $order->get_id();
        // se ordem foi criada corretamente, vamos interarir com api do mercado pago
//        if($order_id) {
//            // check payment method
//            switch ($body_request['payment_method']) {
//                case 'boleto':
//                    $this->create_boleto_payment();
//                    break;
//                case 'pix':
//                    $this->create_pix_payment($order);
//                    break;
//            }
//        }
        $order_as_array = $order->get_data();
        wp_send_json_success(array('order_id' => $order_id, 'order' => $order_as_array));
    }

}