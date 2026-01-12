import {beforeEach, describe, expect, test, vi} from 'vitest'
import {createTestingPinia} from "@pinia/testing";
import {cartStore} from "../../store/cart.js";
import {mount} from '@vue/test-utils'
import CheckoutHeader from '../CheckoutHeader.vue'
import {nextTick} from "vue";

const wrapper = mount(CheckoutHeader, {
    global: {
        plugins: [createTestingPinia({
            createSpy: vi.fn
        })]
    }
})

const cart = cartStore()

describe('componente CheckoutHeader', () => {

    describe('testes básicos', () => {

        test('se o componente está renderizando corretamente', () => {
            expect(CheckoutHeader).toBeTruthy()
            expect(wrapper.exists()).toBe(true)
        });

        describe('testes de renderização de elementos', () => {

            beforeEach(() => {
                // adicionar um item para ver o estado do carrinho
                cart.items = [{id: 1, name: 'Produto 1', price: 100, quantity: 1}]
            })

            test('se não houver nenhum produto', () => {})

            test('para o ícone de apagar, somente mostrar se houver um produto')

            test('para o ícone de apagar, esconder se houver mais de um produto')

            test('para o campo CEP, somente liberar se o checkbox for ligado, mostrar aviso')

            test('para o campo "cor", este campo é um metacampo generico, dps será configurável')

            test('se o ícone do carrinho de compras está presente', () => {
                const cartIcon = wrapper.find('#acesso-cart-icone svg')
                const itens = cart.totalItems
                expect(cartIcon.exists()).toBe(true)
            });

            test('se a quantidade de itens no carrinho está sendo exibida corretamente', () => {
                const cartQuantity = wrapper.find('#acesso-cart-quantidade span')
                expect(cartQuantity.text()).toBe('1')
            });

            test('se a imagem do primeiro item no carrinho está presente', () => {
                const productImage = wrapper.find('#principal-produto img')
                expect(productImage.exists()).toBe(true)
            });
            1

            test('se a quantidade do produto em destaque está sendo exibida corretamente', () => {
                const featuredProductQuantity = wrapper.find('#quantidade-principal-produto span')
                expect(featuredProductQuantity.text()).toBe('1')
            });

            test('deve mostrar o nome do produto em destaque está sendo exibida', () => {
                const featuredProductName = wrapper.find('#principal-produto-titulo')
                expect(featuredProductName.text()).toBe('Produto 1')
            });

            test.skip('se os botões de mais e menos estão presentes', () => {
                // BotaoMainMenos é um componente vue, só preciso verificar se ele está presente
                const mainButtons = wrapper.find('BotaoMainMenos')
                expect(mainButtons.exists()).toBe(true)
            });

            test.skip('se o botão de remover item está presente', () => {
                const removeButton = wrapper.find('BotaoRemoverItem')
                expect(removeButton.exists()).toBe(true)
            });

        })

    })

    describe('testes de inicialização', () => {

        beforeEach(() => {
            // chamar action do pinia para esvaziar o carrinho
            cart.items = []
        })

        test('se não houver nada no carrinho, mostrar mensagem de carrinho vazio', () => {
            const emptyCartMessage = wrapper.find('#carrinho-vazio')
            expect(emptyCartMessage.exists()).toBe(true)
        });

    })

    describe('testes de interação', () => {

        beforeEach(() => {
            cart.items = [
                {id: 1, name: 'Produto 1', price: 100, quantity: 1, extra_info: '', image: ''},
                {id: 2, name: 'Produto 2', price: 200, quantity: 2, extra_info: '', image: ''}
            ]
        })

        test('ao clicar no ícone de sacola, abrir o carrinho', async () => {
            // div do carrinho deve estar escondida
            let cartComponent = wrapper.find('#carrinho')
            expect(cartComponent.exists()).toBe(false)
            // clicar no ícone do carrinho
            const cartIcon = wrapper.find('#acesso-cart-icone')
            await cartIcon.trigger('click')
            // esperar pelo próximo ciclo de atualização
            await nextTick()
            // verificar se o carrinho foi aberto
            cartComponent = wrapper.find('#carrinho')
            expect(cartComponent.exists()).toBe(true)
        })

        // TODO: isso pode ser tonar outro compoenente a parte, pensar em extrair
        describe('interação com o carrinho', () => {

            describe('com o carrinho completo aberto', () => {

                let wrapperCarrinhoAberto;
                beforeEach(async () => {
                    // altera o ref carrinhoAberto do componente para true
                    wrapper.vm.carrinhoAberto = true
                    await wrapper.vm.$nextTick()
                    wrapperCarrinhoAberto = wrapper.find('#carrinho')
                })

                test('deve mostrar todos os itens no carrinho', () => {
                    // verificar se o carrinho foi aberto
                    const cartComponent = wrapper.find('#carrinho')
                    expect(cartComponent.exists()).toBe(true)
                    // verifica se os itens estão presentes
                    const cartItems = wrapper.findAll('.item-carrinho')
                    expect(cartItems.length).toBe(2)
                })

                describe('para cada item no carrinho', () => {

                    test('deve mostrar imagem do produto', () => {
                        const productImage = wrapperCarrinhoAberto.find('.item-carrinho-image')
                        expect(productImage.exists()).toBe(true)
                    })

                    test('deve mostrar o nome do produto', () => {
                        const featuredProductName = wrapperCarrinhoAberto.find('.item-carrinho-name')
                        expect(featuredProductName.text()).toBe('Produto 1')
                    })

                    test.skip('deve mostrar a quantidade do produto em um componente BotaoMaisMenos', () => {
                        const mainButtons = wrapperCarrinhoAberto.find('BotaoMainMenos')
                        expect(mainButtons.exists()).toBe(true)
                    })

                    test('deve mostrar o preço do produto', () => {
                        const featuredProductPrice = wrapperCarrinhoAberto.find('.item-carrinho-price')
                        expect(featuredProductPrice.text()).toContain('100')
                    })

                    test.skip('deve mostrar um ícone para apagar o produto', () => {
                        const removeButton = wrapperCarrinhoAberto.find('BotaoRemoverItem')
                        expect(removeButton.exists()).toBe(true)
                    })

                })

            })

        })

    });

})