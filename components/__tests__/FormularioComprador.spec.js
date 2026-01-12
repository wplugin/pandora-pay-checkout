import {expect, test, vi, describe, beforeEach} from "vitest";
import FormularioComprador from "../FormularioComprador.vue";
import {mount} from "@vue/test-utils";
import {createTestingPinia} from "@pinia/testing";
import {nextTick} from "vue";
import {cartStore} from "../../store/cart.js";

const obterWrapper = (stubActions = true) => {
    const wrapper = mount(FormularioComprador, {
        global: {
            plugins: [createTestingPinia({
                createSpy: vi.fn,
                stubActions
            })]
        }
    })
    const cart = cartStore()
    return {wrapper, cart}
}

describe('componente FormularioComprador', () => {

    let wrapper;
    let cart;

    describe('testes básicos', () => {

        beforeEach(() => {
            ({wrapper, cart} = obterWrapper())
        })

        test('se o componente está renderizando corretamente', () => {
            const {wrapper} = obterWrapper()
            expect(FormularioComprador).toBeTruthy()
            expect(wrapper.exists()).toBe(true)
        })

        describe('teste de renderização dos elementos', () => {

            test('ao iniciar o componente, já deve vir com a opção Pessoa Física selecionada', () => {
                expect(wrapper.find('#fc-cpf').exists()).toBeTruthy()
            })

            test('deve possuir um seletor do tipo de pessoa Física/Jurídica', () => {
                expect(wrapper.find('#fc-tipo-pessoa').exists()).toBeTruthy()
            })

            test('deve possuir o campo nome', () => {
                expect(wrapper.find('#fc-nome').exists()).toBeTruthy()
            })

            test('deve possuir o campo sobrenome', () => {
                expect(wrapper.find('#fc-sobrenome').exists()).toBeTruthy()
            })

            test('deve possuir o campo email', () => {
                expect(wrapper.find('#fc-email').exists()).toBeTruthy()
            })

            test('deve possuir o campo telefone', () => {
                expect(wrapper.find('#fc-telefone').exists()).toBeTruthy()
            })

            describe('se o usuário escolher a opção de Pessoa Física', async () => {

                beforeEach(async () => {
                    const listaOpcoesRadio = wrapper.findComponent({name: 'ListaOpcoesRadio'})
                    listaOpcoesRadio.vm.$emit('escolhido', {id: 'pf', title: 'Pessoa Física'})
                    await nextTick()
                })

                test('deve possuir o campo CPF, se o seletor estiver na posição Física', async () => {
                    expect(wrapper.find('#fc-cpf').exists()).toBeTruthy()
                    expect(wrapper.find('#fc-cnpj').exists()).toBeFalsy()
                })

                test('o campo #fc-nome deve mudar o placeholder para Nome', async () => {
                    expect(wrapper.find('#fc-nome').attributes('placeholder')).toBe('Nome')
                })

                test('o campo #fc-sobrenome deve mudar o placeholder para Sobrenome', async () => {
                    expect(wrapper.find('#fc-sobrenome').attributes('placeholder')).toBe('Sobrenome')
                })

            })

            describe('se o usuário escolher a opção de Pessoa Juridica', () => {

                beforeEach(async () => {
                    // altera a store
                    const listaOpcoesRadio = wrapper.findComponent({name: 'ListaOpcoesRadio'})
                    listaOpcoesRadio.vm.$emit('escolhido', {id: 'pj', title: 'Pessoa Jurídica'})
                    await nextTick()
                })

                test('deve possuir o campo CNPJ, se o seletor estiver na posição Jurídica', async () => {
                    expect(wrapper.find('#fc-cpf').exists()).toBeFalsy()
                    expect(wrapper.find('#fc-cnpj').exists()).toBeTruthy()
                })

                test('o campo #fc-nome deve mudar o placeholder para Razão Social', async () => {
                    expect(wrapper.find('#fc-nome').attributes('placeholder')).toBe('Razão Social')
                })

                test('o campo #fc-sobrenome deve mudar o placeholder para Nome Fantasia', async () => {
                    expect(wrapper.find('#fc-sobrenome').attributes('placeholder')).toBe('Nome Fantasia')
                })

            })

        })

        describe('testes de interação dos elementos', () => {

            test('ao terminar de preencher o campo CPF, salvar os dados do comprador', async () => {
                const {wrapper: localWrapper, cart} = obterWrapper(false)
                // await localWrapper.find('#fc-tipo-pessoa-pf').setChecked(true)
                // await nextTick()
                localWrapper.vm.dados_comprador = {
                    nome: 'João',
                    sobrenome: 'Ninguém',
                    email: 'joao@gmail.com',
                    telefone: '+55929555555',
                    tipo_pessoa: {id: 'pf'}
                }
                await nextTick()
                //
                const salvarDadosCompradorSpy = vi.spyOn(cart, 'saveBuyersInfo')
                //
                const cpfField = localWrapper.find('#fc-cpf')
                await cpfField.setValue('943.881.282-01')
                await cpfField.trigger('blur')
                await nextTick()
                //
                expect(salvarDadosCompradorSpy).toHaveBeenCalled()
            })

            test('ao terminar de preencher os dados de comprador, verificar no pinia se o state liberar_opcoes_pagamento foi alterado pra true', async () => {
                const {wrapper: localWrapper, cart} = obterWrapper(false)
                localWrapper.vm.dados_comprador = {
                    nome: 'João',
                    sobrenome: 'Ninguém',
                    email: 'joao@gmail.com',
                    telefone: '+55929555555',
                    tipo_pessoa: {id: 'pf'}
                }
                await nextTick()
                //
                const salvarDadosCompradorSpy = vi.spyOn(cart, 'saveBuyersInfo')
                //
                const cpfField = localWrapper.find('#fc-cpf')
                await cpfField.setValue('943.881.282-01')
                await cpfField.trigger('blur')
                await nextTick()
                //
                expect(salvarDadosCompradorSpy).toHaveBeenCalled()
                expect(cart.liberar_opcoes_pagamento).toBeTruthy()
            })

        })

    })
})