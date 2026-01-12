import {defineStore} from "pinia";
import api from "./api.js";

export const cartStore = defineStore('cart', {
    state: () => ({
        interromper_verificacao_pagamento: false,
        pagamento_concluido_status: null,
        nonce: null,
        cart_key: null,
        items: [],
        already_in_database: false,
        aceitou_termos: false,
        etapa_checkout: 'endereco',
        etapa_checkout_anterior: null,
        liberar_opcoes_pagamento: false,
        dados_comprador: {
            tipo_pessoa: {id: 'pf', title: 'Pessoa Física'},
            nome: null,
            sobrenome: null,
            email: null,
            telefone: null,
            cpf: null,
            cnpj: null
        },
        endereco_entrega: {
            cep: null,
            rua: null,
            cidade: null,
            uf: null,
            numero: null,
            bairro: null,
            complemento: null
        },
        tipo_entrega: null,
        pagamento: null,
        erroPagamento: false,
        erroPagamentoMessage: null,
        order: null
    }),
    getters: {
        codigoPix() {
            return '1234567890123456789012345678901234567890123456789012345678901234'
        },
        custoEntrega() {
            let valor = (this.tipo_entrega && this.tipo_entrega.cost) ? this.tipo_entrega.cost : 0;
            // formatar em reais, com separador de milhar e duas casas decimais
            return valor.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})
        },
        custoEntregaNumber() {
            return (this.tipo_entrega && this.tipo_entrega.cost) ? this.tipo_entrega.cost : 0;
        },
        precoTotal() {
            let valor = this.items.reduce((acc, item) => {
                acc += item.price * item.quantity
                return acc
            }, 0);
            return valor.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})
        },
        precoTotalNumber() {
            return this.items.reduce((acc, item) => {
                acc += item.price * item.quantity
                return acc
            }, 0);
        },
        quantidadeTotal() {
            return this.items.reduce((acc, item) => {
                acc += item.quantity
                return acc
            }, 0);
        },
        precoTotalComEntrega() {
            return (this.precoTotalNumber + this.custoEntregaNumber).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})
        },
        precoTotalComEntregaNumber() {
            return this.precoTotalNumber + this.custoEntregaNumber
        },
        totalItems() {
            return this.items.length
        },
        primeiroItem() {
            return this.items[0]
        },
        enderecoMinimoPreenchido() {
            return !!this.endereco_entrega.rua
                && !!this.endereco_entrega.cidade
                && !!this.endereco_entrega.uf
                && !!this.endereco_entrega.numero
                && !!this.endereco_entrega.bairro
        },
        tipoEntregaMinimoPreenchido() {
            return !!this.tipo_entrega
        }
    },
    actions: {
        async verificarPagamentoPix() {
            this.interromper_verificacao_pagamento = false;
            const interval = setInterval(async () => {
                if(this.interromper_verificacao_pagamento) {
                    clearInterval(interval);
                    return;
                }
                try {
                    const response = await api.verificarStatusPagamento(this.pagamento.payment_id);
                    if (response.data.status === 'approved') {
                        this.pagamento_concluido_status = 'approved';
                        clearInterval(interval);
                    }
                } catch (e) {
                    console.error(e);
                }
            }, 5000); // Verifica a cada 5 segundos
        },
        async initCarrinho() {
            const cartInfo = await api.fetchCartInfo()
            this.items = cartInfo.items.map(item => {
                const images = (item.images.length > 0) ? item.images.map(image => image.src) : [utilGlobal.default_image]
                //
                const priceString = item.prices.sale_price.toString().slice(0, -2) + '.' + item.prices.sale_price.slice(-2)
                const price = parseFloat(priceString)
                //
                return {
                    id: item.id,
                    key: item.key,
                    images,
                    price,
                    name: item.name,
                    quantity: item.quantity,
                };
            })
        },
        async obterProdutosCarrinho() {
            const items =  await api.fetchCartItems()
            this.items = items
        },
        obterTokenCartao: async (dados_cartao = {}) => {
            try {
                const response = await api.createCardToken(dados_cartao)
                // console.log(this.pagamento)
                // this.pagamento.meta.token = response.data.token
                return response.id
            } catch (e) {
                console.error(e)
                return null
            }
        },
        iniciarMeioPagamento: async function (tipo_pagamento, meta_info = {}) {

            // vamos criar o corpo da requisição
            const billing = {
                first_name: this.dados_comprador.nome,
                last_name: this.dados_comprador.sobrenome,
                address_1: this.endereco_entrega.rua,
                address_2: this.endereco_entrega.complemento,
                city: this.endereco_entrega.cidade,
                state: this.endereco_entrega.uf,
                postcode: this.endereco_entrega.cep,
                country: 'BR',
                email: this.dados_comprador.email,
                phone: this.dados_comprador.telefone,
                meta_data: [
                    {
                        key: 'cpf',
                        value: this.dados_comprador.cpf
                    },
                    {
                        key: 'cnpj',
                        value: this.dados_comprador.cnpj
                    }
                ]
            }
            if (!this.endereco_entrega.complemento) {
                delete billing.address_2
            }

            const shipping = {
                first_name: this.dados_comprador.nome,
                last_name: this.dados_comprador.sobrenome,
                address_1: this.endereco_entrega.rua,
                address_2: this.endereco_entrega.complemento,
                city: this.endereco_entrega.cidade,
                state: this.endereco_entrega.uf,
                postcode: this.endereco_entrega.cep,
                country: 'BR',
                meta_data: [
                    {
                        key: 'cpf',
                        value: this.dados_comprador.cpf
                    },
                    {
                        key: 'cnpj',
                        value: this.dados_comprador.cnpj
                    }
                ]
            }
            if (!this.endereco_entrega.complemento) {
                delete shipping.address_2
            }

            const line_items = this.items.map(item => {
                return {
                    product_id: item.id,
                    quantity: item.quantity
                }
            });

            const body = {
                payment_method: tipo_pagamento.id,
                payment_method_title: tipo_pagamento.title,
                set_paid: true,
                billing,
                shipping,
                line_items,
                meta_info
            }

            this.erroPagamento = false;
            // verifica se a ordem já existe
            if(!this.order) {
                // vamos enviar a requisição
                const response = await api.createOrder(body)
                // vamos verificar qual o tipo de pagamento e chmar o endpoint de cada método de pagamento
                this.order = response.data.order;
            }
            try {
                // se for tipo_pagamento cartão, retorne a função obterTokenCartao
                if(tipo_pagamento.id === 'cartao' && !meta_info.cardToken) {
                    this.pagamento = {
                        order_id: this.order,
                        tipo_pagamento: tipo_pagamento,
                        meta: meta_info
                    }
                    return;
                }
                // se for outro tipo de pagamento, chame o endpoint de pagamento
                const responsePayment = await api.createPayment(this.order, tipo_pagamento.id, meta_info)
                this.pagamento = {
                    order_id: this.order,
                    payment_id: responsePayment.data.payment_id,
                    tipo_pagamento: tipo_pagamento,
                    meta: responsePayment.data
                }
            } catch (e) {
                this.erroPagamento = true;
                this.erroPagamentoMessage = e
            }
        },
        saveBuyersInfo(buyer_info) {
            this.dados_comprador = buyer_info
            this.liberar_opcoes_pagamento = true
        },
        setEtapaCheckout(etapa) {
            this.etapa_checkout = etapa
        },
        async setCart(items) {
            this.items = items;
            await api.syncCart(this.items)
        },
        async addItem(item) {
            this.items.push(item)
            await api.syncCart(this.items)
        },
        async removeItem(index) {
            const itemToRemove = this.items[index]
            this.items.splice(index, 1)
            await api.deleteCartItem(itemToRemove)
        },
        async emptyCart() {
            this.items = []
            await api.syncCart(this.items)
        },
        updateDeliveryAdress(delivery) {
            this.endereco_entrega = delivery
            // TODO: interage com a rest api do woocommerce
        },
        updateBuyersInfo(buyer_info) {
            this.dados_comprador = buyer_info
            // TODO: interage com a rest api do woocommerce
        },
        async adicionarQuantidadePrimeiroItem() {
            const primeiroItem = this.items[0]
            await this.adicionarQuantidade(primeiroItem)
        },
        async removerQuantidadePrimeiroItem() {
            const primeiroItem = this.items[0]
            await this.removerQuantidade(primeiroItem)
        },
        async adicionarQuantidade(item) {
            item.quantity++
            this.items = this.items.map(itemFromState => {
                if(itemFromState.key === item.key) {
                    itemFromState.quantity = item.quantity
                }
                return itemFromState
            })
            await api.updateCartItem(item)
        },
        async removerQuantidade(item) {
            item.quantity--
            this.items = this.items.map(itemFromState => {
                if(itemFromState.key === item.key) {
                    itemFromState.quantity = item.quantity
                }
                return itemFromState
            })
            if(item.quantity <= 0) {
                await api.deleteCartItem(item)
            } else {
                await api.updateCartItem(item)
            }
        },
        async aceitouTermos(termos) {
            this.aceitou_termos = termos
        },
        async obterEnderecoEntrega(cep) {
            try {
                const endereco = await api.fetchShippingAddress(cep)
                const hydrated = {
                    rua: endereco.logradouro,
                    cidade: endereco.localidade,
                    uf: endereco.uf,
                    bairro: endereco.bairro,
                    numero: null,
                    complemento: null
                }
                this.endereco_entrega = hydrated
                return Promise.resolve(hydrated)
            } catch (e) {
                return Promise.reject(e)
            }
        },
        async getTiposEntrega(cep) {
            const tiposEntrega = await api.fetchShippingMethods(cep)
            return Promise.resolve(tiposEntrega)
            // return Promise.resolve([
            //     {
            //         id: "flat_rate",
            //         title: "Taxa fixa",
            //         cost: 55.00,
            //         estimate: 'Em 5 dias úteis'
            //     },
            //     {
            //         id: "free_shipping",
            //         title: "Frete grátis",
            //         cost: 0.00,
            //         estimate: 'Em 10 dias úteis'
            //     },
            //     {
            //         id: "local_pickup",
            //         title: "Retirada no local",
            //         cost: 0.00,
            //         estimate: 'Em 2 dias úteis'
            //     }
            // ])
        },
        updateDeliveryType(deliveryType) {
            this.tipo_entrega = deliveryType
        }
    },
})