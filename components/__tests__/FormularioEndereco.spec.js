import {describe, vi, test, expect, beforeEach} from "vitest";
import FormularioEndereco from "../FormularioEndereco.vue";
import {flushPromises, mount} from '@vue/test-utils'
import {createTestingPinia} from "@pinia/testing";
import {cartStore} from "../../store/cart.js";
import {nextTick, watch} from "vue";

let wrapper = mount(FormularioEndereco, {
    global: {
        plugins: [createTestingPinia({
            createSpy: vi.fn
        })]
    }
})

let cart;

describe('componente FormularioEndereco', () => {

    describe('testes básicos', () => {

        test('se o componente está renderizando corretamente', () => {
            expect(FormularioEndereco).toBeTruthy()
            expect(wrapper.exists()).toBe(true)
        })

        describe('teste de renderização dos elementos', () => {

            test('deve possuir um campo de teste para o CEP', () => {
                const inputCep = wrapper.find('#cep')
                expect(inputCep.exists()).toBe(true)
            })

            test('deve possuir um link com o label "Não sabe seu CEP?"', () => {
                const linkCep = wrapper.find('#nao-sabe-cep')
                expect(linkCep.exists()).toBe(true)
                expect(linkCep.text()).toBe('Não sabe seu CEP?')
            })

        })

        describe('teste de interação', () => {

            test('o formulário de endereço só pode mostrar os próximos campos se houver confirmação do botão de termos', async () => {
                // alterar prop concordou_com_termos_de_uso para true na montagem do componente
                const localWrapper = mount(FormularioEndereco, {
                    props: {concordou_com_termos_de_uso: true}
                });
                await localWrapper.find('#termos').setChecked()
                await localWrapper.vm.$nextTick()
                // verificação inicial do estado
                let proximoForm = localWrapper.find('#consulta-cep')
                expect(proximoForm.exists()).toBe(false)
                // a próxima etapa para endereço só pode ser mostrada se um cep foi digitado e o termo de aceite aprovado
                const cepInputText = localWrapper.find('#cep')
                await cepInputText.setValue('69010425')
                // verifica se o formulario foi liberado
                proximoForm = localWrapper.find('#consulta-cep')
                expect(proximoForm.exists()).toBeTruthy()
            })

            test('ao terminar de preencher o cep, o formulário deve mostrar uma mensagem indicando o usuário para clicar no botão de aceite de termos', async () => {
                // alterar prop concordou_com_termos_de_uso para true na montagem do componente
                const localWrapper = mount(FormularioEndereco, {
                    props: {concordou_com_termos_de_uso: false}
                });
                // preencher o cep
                const cepInputText = localWrapper.find('#cep')
                await cepInputText.setValue('69010425')
                // verificar se a mensagem foi renderizada
                const mensagem = localWrapper.find('#termos-aceitos-tooltip')
                expect(mensagem.exists()).toBeTruthy()

            })

            test('se o usuário clicar no link Alterar Endereço, esconda os campos número, complemento', async () => {
                // já deve existir um endereço alocado anteriormente
                cartStore.endereco_entrega = {
                    rua: '123',
                    cidade: 'manaus',
                    estado: 'am',
                    numero: '01920',
                    bairro: 'praça 14',
                    complemento: ''
                }
                // clique no link "Alterar"
                wrapper.esconderFormularioParcial = true
                // teste se os campos de cep, número e complemento estão escondidos
                expect(wrapper.find('#formulario-endereco-parcial').exists()).toBeFalsy()
                // para verificar se o formulário completo abriu, verificar arquivo ResumoEndereco.spec.js
            })

            describe('depois que aceitar os termos e colocar um cep', () => {

                beforeEach(async () => {
                    wrapper = mount(FormularioEndereco, {
                        global: {
                            plugins: [createTestingPinia({
                                createSpy: vi.fn
                            })]
                        },
                    });
                    wrapper.find('#termos').setChecked()
                    await wrapper.vm.$nextTick()

                    cart = cartStore()
                    cart.getTiposEntrega = vi.fn().mockResolvedValue([
                        {id: 1, nome: 'Entrega normal'},
                        {id: 2, nome: 'Entrega expressa'}
                    ])
                    cart.aceitou_termos = false
                })

                test('se apagar o cep, esconda o formulário de opções de frete', async () => {
                    // alterar o cep para um válido
                    const cepInputText = wrapper.find('#cep')
                    await cepInputText.setValue('69010425')
                    // de mostrar o componente de listagem de opções de frete
                    // await wrapper.vm.$nextTick()
                    await flushPromises()
                    //
                    const listaFrete = wrapper.findComponent({name: 'ListaOpcoesFrete'})
                    expect(listaFrete.exists()).toBeTruthy()
                    // apagar o cep
                    await cepInputText.setValue('')
                    // verificar se o componente de opções de frete foi escondido
                    expect(listaFrete.exists()).toBeFalsy()
                })

                test('deve mostrar as opções de frete disponíveis', async () => {
                    // alterar o cep para um válido
                    const cepInputText = wrapper.find('#cep')
                    await cepInputText.setValue('69010425')
                    // de mostrar o componente de listagem de opções de frete
                    // await wrapper.vm.$nextTick()
                    await flushPromises()
                    //
                    const listaFrete = wrapper.findComponent({name: 'ListaOpcoesFrete'})
                    expect(listaFrete.exists()).toBeTruthy()
                })

                describe('rotina de consulta cep', () => {

                    test('a consulta deve esperar completar todo o cep antes de mostrar as opções de frete', async () => {

                        // alterar o cep para um válido
                        const cepInputText = wrapper.find('#cep')
                        await cepInputText.setValue('6901042')
                        // não deve chamar a busca de opções de frete
                        expect(cart.getTiposEntrega).not.toHaveBeenCalled()

                        // caso positivo
                        await cepInputText.setValue('69010425')
                        // deve chamar a busca de opções de frete
                        expect(cart.getTiposEntrega).toHaveBeenCalledWith('69010-425')
                    })

                    test('deve fazer uma consulta para obter opções de frete para o cep', async () => {
                        // alterar o cep para um válido
                        const cepInputText = wrapper.find('#cep')
                        await cepInputText.setValue('69010425')
                        // temos
                        expect(cart.getTiposEntrega).toHaveBeenCalledWith('69010-425')
                    })

                    test('deve mostrar uma mensagem de erro caso a busca de opções de frete falhar', async () => {
                        cart.getTiposEntrega = vi.fn().mockRejectedValue(new Error('Erro ao buscar opções de frete'))
                        const cepInputText = wrapper.find('#cep')
                        await cepInputText.setValue('69010425')
                        await flushPromises()
                        expect(wrapper.vm.erroOpcoesFrete).toBeTruthy()

                    })

                    test('deve mostrar uma mensagem de "não encontrado" caso a busca de opções de frete não encontre nenhum', async () => {
                        cart.getTiposEntrega = vi.fn().mockResolvedValue([])
                        expect(wrapper.vm.erroOpcoesFreteVazio).toBeFalsy()
                        const cepInputText = wrapper.find('#cep')
                        await cepInputText.setValue('69010425')
                        await flushPromises()
                        expect(wrapper.vm.erroOpcoesFreteVazio).toBeTruthy()
                    })

                })

                describe('ao escolher uma opção de frete', () => {

                    beforeEach(async () => {
                        wrapper = mount(FormularioEndereco, {
                            propsData: {concordou_com_termos_de_uso: true},
                            global: {
                                plugins: [createTestingPinia({
                                    createSpy: vi.fn,
                                    stubActions: false
                                })]
                            }
                        });
                        wrapper.find('#termos').setChecked()
                        await wrapper.vm.$nextTick()

                        cart = cartStore()
                        cart.getTiposEntrega = vi.fn().mockResolvedValue([
                            {id: 1, nome: 'Entrega normal'},
                            {id: 2, nome: 'Entrega expressa'}
                        ])
                        //
                        const cepInputText = wrapper.find('#cep')
                        await cepInputText.setValue('69010425')
                        await flushPromises()
                    })

                    test('deve esconder as opções de frete', () => {
                        const listaFrete = wrapper.findComponent({name: 'ListaOpcoesFrete'})
                        expect(listaFrete.exists()).toBeTruthy()

                        const resumoEndereco = wrapper.findComponent({name: 'ResumoEndereco'})
                        expect(resumoEndereco.exists()).toBeFalsy()
                    })

                    test('deve mostrar o componente ResumoEndereco, com a opção de frete selecionada', async () => {
                        // dispara o evento @escolhido para o componente ListaOpcoesFrete
                        const listaOpcaioFrete = wrapper.findComponent({name: 'ListaOpcoesFrete'})
                        listaOpcaioFrete.vm.$emit('escolhido', {id: 1, nome: 'Entrega normal'})
                        await wrapper.vm.$nextTick()
                        // verifica se o componente ResumoEndereco foi renderizado
                        const resumoEndereco = wrapper.findComponent({name: 'ResumoEndereco'})
                        expect(resumoEndereco.exists()).toBeTruthy()
                    })

                    test('deve atualizar o estado do store com a opção de frete escolhida', async () => {
                        // dispara o evento @escolhido para o componente ListaOpcoesFrete
                        const listaOpcaioFrete = wrapper.findComponent({name: 'ListaOpcoesFrete'})
                        listaOpcaioFrete.vm.$emit('escolhido', {id: 1, nome: 'Entrega normal'})
                        await wrapper.vm.$nextTick()
                        // verifica se o estado do store foi atualizado
                        expect(cart.tipo_entrega).toStrictEqual({id: 1, nome: 'Entrega normal'})
                    })

                    test('deve mostrar os campos de número e complemento', async () => {
                        // dispara o evento @escolhido para o componente ListaOpcoesFrete
                        const listaOpcaioFrete = wrapper.findComponent({name: 'ListaOpcoesFrete'})
                        listaOpcaioFrete.vm.$emit('escolhido', {id: 1, nome: 'Entrega normal'})
                        await wrapper.vm.$nextTick()
                        // verifica se a div com id formulario-endereco-parcial foi renderizada
                        const formularioParcial = wrapper.find('#formulario-endereco-parcial')
                        expect(formularioParcial.exists()).toBeTruthy()
                    })

                    describe('ao preenncher os campos de número e complemento', () => {

                        beforeEach(async () => {

                            // deve ter o wrapper com o cep preenchido, opção de frete escolhida e o componente ResumoEndereco renderizado
                            wrapper = mount(FormularioEndereco, {
                                propsData: {concordou_com_termos_de_uso: true},
                                global: {
                                    plugins: [createTestingPinia({
                                        createSpy: vi.fn,
                                        stubActions: false
                                    })]
                                }
                            });
                            wrapper.find('#termos').setChecked()
                            await wrapper.vm.$nextTick()

                            cart = cartStore()
                            cart.getTiposEntrega = vi.fn().mockResolvedValue([
                                {id: 1, nome: 'Entrega normal'},
                                {id: 2, nome: 'Entrega expressa'}
                            ])
                            //
                            const cepInputText = wrapper.find('#cep')
                            await cepInputText.setValue('69010425')
                            await flushPromises()
                            const listaOpcaioFrete = wrapper.findComponent({name: 'ListaOpcoesFrete'})
                            listaOpcaioFrete.vm.$emit('escolhido', {id: 1, nome: 'Entrega normal'})

                        })

                        test('deve atualizar o estado do store com o número', async () => {
                            const numeroInput = wrapper.find('#numero')
                            await numeroInput.setValue('123')
                            await nextTick()
                            expect(cart.endereco_entrega.numero).toBe('123')
                        })

                        test('deve atualizar o estado do store com o complemento', async () => {
                            const complementoInput = wrapper.find('#complemento')
                            await complementoInput.setValue('casa 8')
                            await nextTick()
                            expect(cart.endereco_entrega.complemento).toBe('casa 8')
                        })

                        test.skip('deve mostrar o botão "Finalizar compra" se o cep, forma de frete, endereço e número forem preenchidos', async () => {

                            const numeroInput = wrapper.find('#numero')
                            await numeroInput.setValue('123')

                            const complementoInput = wrapper.find('#complemento')
                            await complementoInput.setValue('casa 8')

                            await wrapper.vm.$nextTick()

                            const botaoFinalizarCompra = wrapper.find('#botao-continuar-dados-pessoais')
                            expect(botaoFinalizarCompra.exists()).toBeTruthy()
                        })

                    })

                })

                describe('após escolher uma opção de frete', () => {

                    beforeEach(async () => {
                        // para chegar na tela de resumo, primeiro devemos:
                        // colocar o cep, aceitar os termos de uso e escolher uma opção de frete
                        wrapper = mount(FormularioEndereco, {
                            global: {
                                plugins: [createTestingPinia({
                                    createSpy: vi.fn,
                                    stubActions: false
                                })]
                            }
                        })
                        // aceita os termos e preenche o cep
                        wrapper.find('#termos').setChecked()
                        const cepInputText = wrapper.find('#cep')
                        await cepInputText.setValue('69010-425')
                        await flushPromises()
                        // escolhe uma opção de frete
                        const listaOpcaioFrete = wrapper.findComponent({name: 'ListaOpcoesFrete'})
                        listaOpcaioFrete.vm.$emit('escolhido', {id: 1, nome: 'Entrega normal'})
                        await wrapper.vm.$nextTick()
                    })

                    test('se colocar outro cep, deve-se enconder o componente ResumoEndereco', async () => {
                        // o componente ResumoEndereco deve estar renderizado
                        const resumoEndereco = wrapper.find('#endereco-resumo')
                        expect(resumoEndereco.exists()).toBeTruthy()
                        // vamos colocar outro cep
                        const cepInputText = wrapper.find('#cep')
                        await cepInputText.setValue('69010-421')
                        await cepInputText.trigger('input')
                        await flushPromises()
                        // o componente ResumoEndereco deve estar escondido
                        const resumoEnderecoEscondido = wrapper.find('#endereco-resumo')
                        expect(resumoEnderecoEscondido.exists()).toBeFalsy()
                    })
                })

            })

        });
    })

});