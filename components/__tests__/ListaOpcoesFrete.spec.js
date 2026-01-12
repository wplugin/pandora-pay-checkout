import {describe, expect, test} from "vitest";
import {mount} from '@vue/test-utils'
import ListaOpcoesFrete from "../ListaOpcoesFrete.vue";

describe('ListaOpcoesFrete', () => {
    test('emits escolhido event when opcaoFreteSelecionada changes', async () => {
        const opcoes = [
            {id: 1, title: 'Opção 1', estimate: '1-2 dias'},
            {id: 2, title: 'Opção 2', estimate: '2-3 dias'}
        ]
        const wrapper = mount(ListaOpcoesFrete, {
            props: {opcoes}
        })

        // localize o segundo input do tipo radio e escolha ele
        const input = wrapper.findAll('input[type="radio"]').at(1)
        await input.setValue(opcoes[1])
        await input.trigger('change')
        await wrapper.vm.$nextTick()

        expect(wrapper.emitted()).toHaveProperty('escolhido')
        expect(wrapper.emitted().escolhido[0]).toEqual([opcoes[1]])
    })
})