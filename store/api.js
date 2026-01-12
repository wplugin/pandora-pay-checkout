import {loadMercadoPago} from "@mercadopago/sdk-js";

export default {
    async verificarStatusPagamento(payment_id) {
        const url = `${apiGlobal.pandora_pay_endpoint}/payments/status/${payment_id}`;
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: this.generateHeaderRequest({
                    Authorization: 'Bearer ' + apiGlobal.pandora_pay_jwt
                })
            });
            const responseJson = await response.json();
            if (!responseJson.success) {
                throw new Error('Erro ao verificar status do pagamento. Tente novamente.');
            }
            return Promise.resolve(responseJson);
        } catch (error) {
            return Promise.reject(error);
        }
    },
    generateHeaderRequest(headers = {}) {
        const default_headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Nonce': apiGlobal.wc_nonce
        }
        // console.log(default_headers)
        return {...default_headers, ...headers};
    },
    async updateCartItem(item) {
        const url = apiGlobal.wc_base_url + '/store/v1/cart/update-item';
        const urlInstance = new URL(url);
        urlInstance.searchParams.append('key', item.key);
        urlInstance.searchParams.append('quantity', item.quantity);

        const response = await fetch(urlInstance, {
            method: 'POST',
            headers: this.generateHeaderRequest({
                'Authorization': 'Basic ' + apiGlobal.api_key
            })
        })

        return response.ok ? Promise.resolve() : Promise.reject();
    },
    fetchCartItems() {
        // return Promise.resolve(cartGlobal.items)
        return Promise.resolve([])
    },
    async fetchCartInfo() {
        // console.log(apiGlobal)
        const cartInfoResponse = await fetch(apiGlobal.cart_endpoint + '?cart_key=' + apiGlobal.cart_key)
        const cartInfo = await cartInfoResponse.json()
        // this.nonce = cartInfoResponse.headers.Nonce
        return Promise.resolve(cartInfo)
    },
    async deleteCartItem(item) {

        const url = apiGlobal.wc_base_url + '/store/v1/cart/remove-item';
        const urlInstance = new URL(url);
        urlInstance.searchParams.append('key', item.key);

        const response = await fetch(urlInstance, {
            method: 'POST',
            headers: this.generateHeaderRequest({
                'Authorization': 'Basic ' + apiGlobal.api_key
            })
        })

        return response.ok ? Promise.resolve() : Promise.reject();
    },
    async syncCart(items) {
        const body = {
            key: cartKey.key,
            items: items
        }
        // js fetch post request
        // console.log(apiGlobal.cart_endpoint)
        const request = await fetch(apiGlobal.cart_endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })
        // console.log(request)
        return Promise.resolve()
    },
    fetchShippingZones() {

    },
    async fetchShippingMethods(cep) {
        let types = []
        // consulte /wp-json/wc/v3/shipping/zones do wordpress
        // inclua o consumer_key no headers da requisição
        const request_url = apiGlobal.wc_base_url + '/v3/shipping/zones'
        const request_url_object = new URL(request_url);
        const request = await fetch(request_url_object, {
            method: 'GET',
            headers: this.generateHeaderRequest({
                'Authorization': 'Basic ' + apiGlobal.api_key
            })
        })
        const shippingZones = await request.json()
        // agora precisamos encontrar o cep dentro das zonas de envio
        // faça um loop e envie uma requisição para cada zona de envio
        for (const zone of shippingZones) {
            const request_url = apiGlobal.wc_base_url + '/v3/shipping/zones/' + zone.id + '/methods'
            const request_url_object = new URL(request_url);
            const request = await fetch(request_url_object, {
                method: 'GET',
                headers: this.generateHeaderRequest({
                    'Authorization': 'Basic ' + apiGlobal.api_key
                })
            })
            const shippingMethods = await request.json()
            types = [...types, ...shippingMethods.map((method) => {
                return {
                    id: method.id,
                    title: method.title,
                    slug: method.slug,
                    estimate: null
                }
            })]
        }

        return types
    },
    async fetchShippingAddress(cep) {
        const request_url = `https://viacep.com.br/ws/${cep}/json/`
        const request = await fetch(request_url)
        const response = await request.json()
        // lançar erro
        // console.log(response)
        if (!response.cep) {
            throw new Error('CEP inválido')
        }
        return response
    },
    async createOrder(orderData) {
        // const url = apiGlobal.wc_base_url + '/v3/orders';
        const url = apiGlobal.payments_endpoint + '/create_order';
        const response = await fetch(url, {
            method: 'POST',
            headers: this.generateHeaderRequest({
                'Authorization': 'Basic ' + apiGlobal.api_key
            }),
            body: JSON.stringify(orderData)
        })
        return await response.json()
    },
    async createPayment(order, tipo_pagamento_id, meta_info = {}) {
        const url = apiGlobal.pandora_pay_endpoint + '/payments/' + tipo_pagamento_id;
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: this.generateHeaderRequest({
                    Authorization: 'Bearer ' + apiGlobal.pandora_pay_jwt
                }),
                body: JSON.stringify({
                    order,
                    meta_info
                })
            })
            // analisando resposta
            const responseJson = await response.json()
            // // console.log('saída', responseJson)
            // if (!responseJson.success) {
            //     throw new Error(responseJson.data.error)
            // }
            return Promise.resolve(responseJson)
        } catch (error) {
            return Promise.reject(error)
        }

    },
    async createCardToken(dados_cartao) {
        try {
            await loadMercadoPago()
            const mp = new window.MercadoPago(
                apiGlobal.mercadopago_public_token,
                {locale: 'pt-BR'})
            return await mp.createCardToken(dados_cartao)
        } catch (error) {
            // console.error(error)
        }
    }
}