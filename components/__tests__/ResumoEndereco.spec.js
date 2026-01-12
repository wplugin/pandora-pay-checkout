import ResumoEndereco from "../ResumoEndereco.vue";
import {mount} from "@vue/test-utils";
import {createTestingPinia} from "@pinia/testing";
import {vi, describe, expect, test, beforeEach} from "vitest";
import {cartStore} from "../../store/cart.js";
import {nextTick} from "vue";

let wrapper;
let cart;

describe('componente ResumoEndereco', () => {

    describe('testes básicos', () => {

        beforeEach(() => {
            wrapper = mount(ResumoEndereco, {
                global: {
                    plugins: [createTestingPinia({
                        createSpy: vi.fn
                    })]
                }
            })
            cart = cartStore()
        })

        test('se o componente está renderizando corretamente', () => {
            expect(ResumoEndereco).toBeTruthy()
            expect(wrapper.exists()).toBeTruthy()
        })

        describe('renderização dos elementos', () => {

            describe('se o usuário já tem um endereço selecionado', () => {

                beforeEach(() => {
                    wrapper = mount(ResumoEndereco, {
                        global: {
                            plugins: [createTestingPinia({
                                createSpy: vi.fn
                            })]
                        }
                    })
                    cart = cartStore()
                    cart.endereco_entrega = {
                        rua: 'Rua X',
                        cidade: 'Cidade',
                        uf: 'Estado',
                        numero: '123',
                        bairro: 'Bairro',
                        complemento: 'aksjflaks'
                    }
                    wrapper.vm.abrirFormularioCompleto = false;
                    wrapper.vm.alterarEndereco = false;
                })

                test('deve mostrar o componente de resumo de endereço', () => {
                    expect(wrapper.find('#endereco-resumo').exists()).toBeTruthy()
                })

                test('deve esconder o formulário de endereço completo', () => {
                    expect(wrapper.find('#endereco-formulario-completo').exists()).toBeFalsy()
                })

                describe('para o componente resumo de endereço', () => {

                    let componenteResumo;
                    beforeEach(() => {
                        wrapper = mount(ResumoEndereco, {
                            global: {
                                plugins: [createTestingPinia({
                                    createSpy: vi.fn
                                })]
                            }
                        })
                        cart = cartStore()
                        cart.endereco_entrega = {
                            rua: 'Rua X',
                            cidade: 'Cidade',
                            uf: 'Estado',
                            numero: '123',
                            bairro: 'Bairro',
                            complemento: 'Complemento'
                        }
                        wrapper.vm.abrirFormularioCompleto = false;
                        wrapper.vm.alterarEndereco = false;

                        componenteResumo = wrapper.find('#endereco-resumo')
                    })

                    test('se o campo complemento estiver vazio, não mostrar essa informação', async () => {
                        cart.endereco_entrega.complemento = ''
                        await nextTick()
                        expect(componenteResumo.text()).not.toContain('Complemento')
                        expect(componenteResumo.text()).not.toContain('null')
                        expect(componenteResumo.text()).not.toContain('undefined')
                    })

                    // deve mostrar a rua, bairro, cidade e estado
                    test('deve mostrar a rua, bairro, cidade e estado', () => {
                        expect(componenteResumo.text()).toContain('Rua X')
                        expect(componenteResumo.text()).toContain('Bairro')
                        expect(componenteResumo.text()).toContain('Cidade')
                        expect(componenteResumo.text()).toContain('Estado')
                    })

                    // deve mostrar um link para alterar endereço
                    test('deve mostrar um link para alterar endereço', () => {
                        expect(componenteResumo.text()).toContain('Alterar')
                    })

                    // deve mostrar um botão para adicionar novo endereço
                    test('deve mostrar um botão para adicionar novo endereço', () => {
                        expect(componenteResumo.html()).toContain('svg')
                    })

                    describe('ao clicar no link de alterar endereço', () => {

                        beforeEach(() => {
                            wrapper = mount(ResumoEndereco, {
                                global: {
                                    plugins: [createTestingPinia({
                                        createSpy: vi.fn,
                                        stubActions: false
                                    })]
                                }
                            })
                            cart = cartStore()
                            cart.endereco_entrega = {
                                rua: 'Rua X',
                                cidade: 'Cidade',
                                uf: 'Estado',
                                numero: '123',
                                bairro: 'Bairro',
                                complemento: 'aksjflaks'
                            }
                            wrapper.vm.abrirFormularioCompleto = false;
                            wrapper.vm.alterarEndereco = false;
                        })

                        test('deve esconder o componente de resumo de endereço', async () => {
                            await wrapper.vm.abrirFormularioAlteracao()
                            await nextTick()
                            expect(wrapper.find('#endereco-resumo').exists()).toBeFalsy()
                            expect(wrapper.find('#endereco-formulario-completo').exists()).toBeTruthy()
                        })

                        test('deve mostrar o formulário completo de endereço, com os dados carregados', async () => {
                            await wrapper.vm.abrirFormularioAlteracao()
                            await nextTick()
                            const formulario = await wrapper.find('#endereco-formulario-completo')
                            // verifica nos campos de formulário se os dados estão carregados
                            expect(formulario.find('#efc-rua').element.value).toBe('Rua X')
                            expect(formulario.find('#efc-cidade').element.value).toBe('Cidade')
                            expect(formulario.find('#efc-estado').element.value).toBe('Estado')
                            expect(formulario.find('#efc-numero').element.value).toBe('123')
                            expect(formulario.find('#efc-bairro').element.value).toBe('Bairro')
                            expect(formulario.find('#efc-complemento').element.value).toBe('aksjflaks')
                        })

                        test('deve salvar as alterações no endereço', async () => {
                            await wrapper.vm.abrirFormularioAlteracao()
                            await nextTick()
                            wrapper.vm.endereco = {
                                rua: 'Rua Y',
                                cidade: 'Cidade Y',
                                uf: 'Estado Y',
                                numero: '123 Y',
                                bairro: 'Bairro Y',
                                complemento: 'complemento Y'
                            }
                            await wrapper.find('#efc-form').trigger('submit');
                            await nextTick()
                            // verifica na store se os dados de endereco_entrega foram alterados
                            expect(cart.endereco_entrega).toEqual({
                                rua: 'Rua Y',
                                cidade: 'Cidade Y',
                                uf: 'Estado Y',
                                numero: '123 Y',
                                bairro: 'Bairro Y',
                                complemento: 'complemento Y'
                            })
                        })

                    })

                    describe('ao clicar no link de adicionar novo endereço', () => {

                        beforeEach(() => {
                            wrapper = mount(ResumoEndereco, {
                                global: {
                                    plugins: [createTestingPinia({
                                        createSpy: vi.fn
                                    })]
                                }
                            })
                            cart = cartStore()
                            cart.endereco_entrega = {
                                rua: 'Rua X',
                                cidade: 'Cidade',
                                uf: 'Estado',
                                numero: '123',
                                bairro: 'Bairro',
                                complemento: 'aksjflaks'
                            }
                            wrapper.vm.abrirFormularioCompleto = false;
                            wrapper.vm.alterarEndereco = false;
                        })

                        test('deve esconder o componente de resumo de endereço', async () => {
                            await wrapper.vm.abrirFormularioNovo()
                            await nextTick()
                            expect(wrapper.find('#endereco-resumo').exists()).toBeFalsy()
                            expect(wrapper.find('#endereco-formulario-completo').exists()).toBeTruthy()
                        })

                        test('deve mostrar o formulário completo de endereço vazio', async () => {
                            await wrapper.vm.abrirFormularioNovo()
                            await nextTick()
                            const formulario = await wrapper.find('#endereco-formulario-completo')
                            // verifica nos campos de formulário se os dados estão carregados
                            expect(formulario.find('#efc-rua').exists()).toBeTruthy()
                            expect(formulario.find('#efc-cidade').exists()).toBeTruthy()
                            expect(formulario.find('#efc-estado').exists()).toBeTruthy()
                            expect(formulario.find('#efc-numero').exists()).toBeTruthy()
                            expect(formulario.find('#efc-bairro').exists()).toBeTruthy()
                            expect(formulario.find('#efc-complemento').exists()).toBeTruthy()

                            expect(formulario.find('#efc-rua').element.value).toBe('')
                            expect(formulario.find('#efc-cidade').element.value).toBe('')
                            expect(formulario.find('#efc-estado').element.value).toBe('')
                            expect(formulario.find('#efc-numero').element.value).toBe('')
                            expect(formulario.find('#efc-bairro').element.value).toBe('')
                            expect(formulario.find('#efc-complemento').element.value).toBe('')
                        })

                    })

                })

            })

        })

    })

    describe('testes de interação', () => {

        beforeEach(() => {
            wrapper = mount(ResumoEndereco, {
                global: {
                    plugins: [createTestingPinia({
                        createSpy: vi.fn,
                        stubActions: false
                    })]
                }
            })
            cart = cartStore()
            cart.endereco_entrega = {
                rua: 'Rua X',
                cidade: 'Cidade',
                uf: 'Estado',
                numero: '123',
                bairro: 'Bairro',
                complemento: 'aksjflaks'
            }
            wrapper.vm.abrirFormularioCompleto = false;
            wrapper.vm.alterarEndereco = false;
        })

        test('salvando/alterando endereço', async () => {
            await wrapper.vm.abrirFormularioNovo()
            await nextTick()
            wrapper.vm.endereco = {
                rua: 'Rua Y',
                cidade: 'Cidade Y',
                uf: 'Estado Y',
                numero: '123 Y',
                bairro: 'Bairro Y',
                complemento: 'complemento Y'
            }
            await wrapper.find('#efc-form').trigger('submit');
            await nextTick()
            // verifica na store se os dados de endereco_entrega foram alterados
            expect(cart.endereco_entrega).toEqual({
                rua: 'Rua Y',
                cidade: 'Cidade Y',
                uf: 'Estado Y',
                numero: '123 Y',
                bairro: 'Bairro Y',
                complemento: 'complemento Y'
            })
        })

    })

})