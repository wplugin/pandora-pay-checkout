import {beforeEach, describe, expect, test, vi} from "vitest";
import {mount} from "@vue/test-utils";
import {createTestingPinia} from "@pinia/testing";
import {cartStore} from "../../store/cart.js";
import FormularioPagamento from "../FormularioPagamento.vue";

const obterWrapper = (stubActions = true, cartState) => {
    const wrapper = mount(FormularioPagamento, {
        global: {
            plugins: [createTestingPinia({
                createSpy: vi.fn,
                stubActions
            })]
        }
    })
    const cart = cartStore()
    if (cartState) {
        // mesclar estados
        Object.assign(cart, cartState)
    }
    return {wrapper, cart}
}

describe('componente FormularioPagamento', () => {

    let wrapper;
    let cart;

    describe('testes básicos', () => {

        beforeEach(() => {
            ({wrapper, cart} = obterWrapper())
        })

        test('se o componente está renderizando corretamente', () => {
            const {wrapper} = obterWrapper()
            expect(FormularioPagamento).toBeTruthy()
            expect(wrapper.exists()).toBe(true)
        })

        describe('teste de renderização dos elementos', () => {

            test('se o cart.etapa_checkout for comprador ou pagamento, o seletor de tipo de pagamento deve aparecer', async () => {
                const {wrapper: wrapper1} = obterWrapper(false, {etapa_checkout: 'comprador'})
                await wrapper1.vm.$nextTick()
                expect(wrapper1.find('#fp-tipo-pagamento').exists()).toBeTruthy()
                //
                const {wrapper: wrapper2} = obterWrapper(false, {etapa_checkout: 'pagamento'})
                await wrapper2.vm.$nextTick()
                expect(wrapper2.find('#fp-tipo-pagamento').exists()).toBeTruthy()
            })

            test('se o cart.etapa_checkout for comprador, o radio button de tipo de pagamento deve estar disabled', async () => {

                const {wrapper} = obterWrapper(false, {etapa_checkout: 'comprador'})
                await wrapper.vm.$nextTick()
                expect(wrapper.find('#fp-tipo-pagamento').exists()).toBeTruthy()

                const radioButtons = wrapper.findAll('#fp-tipo-pagamento input')
                expect(radioButtons.length).toBe(3)
                // verifique se o atributo disabled está definido
                radioButtons.forEach(radioButton => {
                    expect(radioButton.attributes('disabled')).toBeDefined()
                })
            })

            test('se o cart.etapa_checkout for pagamento, o seletor de tipo de pagamento deve estar habilitado', async () => {
                const {wrapper} = obterWrapper(false, {etapa_checkout: 'pagamento'})
                await wrapper.vm.$nextTick()
                expect(wrapper.find('#fp-tipo-pagamento').exists()).toBeTruthy()
                expect(wrapper.find('#fp-tipo-pagamento').attributes('disabled')).toBeUndefined()
            })

        })

        describe('modos de pagamento', () => {

            describe('para pagamento PIX', () => {

                test('deve mostrar um contador em uma tela e esperar configurmação do pagemento')

                test('caso o contador de pagamento expirar, ir pra tela final, com um status de "aguardando confirmação de pagamento"')

            })

        })

    })

})