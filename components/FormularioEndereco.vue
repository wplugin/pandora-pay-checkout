<template>
  <div class="">
    <div class="input-cep">
      <div class="flex flex-col">
        <div class="flex flex-row align-middle">
          <svg viewBox="0 0 576 512" class="w-7 h-7 fill-current text-fuchsia-500">
            <path
                d="M575.8 255.5c0 18-15 32.1-32 32.1h-32l.7 160.2c0 2.7-.2 5.4-.5 8.1V472c0 22.1-17.9 40-40 40H456c-1.1 0-2.2 0-3.3-.1c-1.4 .1-2.8 .1-4.2 .1H416 392c-22.1 0-40-17.9-40-40V448 384c0-17.7-14.3-32-32-32H256c-17.7 0-32 14.3-32 32v64 24c0 22.1-17.9 40-40 40H160 128.1c-1.5 0-3-.1-4.5-.2c-1.2 .1-2.4 .2-3.6 .2H104c-22.1 0-40-17.9-40-40V360c0-.9 0-1.9 .1-2.8V287.6H32c-18 0-32-14-32-32.1c0-9 3-17 10-24L266.4 8c7-7 15-8 22-8s15 2 21 7L564.8 231.5c8 7 12 15 11 24z"/>
          </svg>
          <h4 class="ml-2 text-xl font-bold text-white">Endereço</h4>
        </div>
        <small class="text-left text-xs font-bold mt-1">Preencha as informações de entrega:</small>
      </div>
      <div class="flex flex-col content-start">
        <input type="text" id="cep" name="cep" placeholder="CEP"
               class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
               v-model="cep" v-maska data-maska="#####-###"/>
        <a id="nao-sabe-cep" class="underline inline mt-2 text-left text-xs text-primary" href="#">Não sabe seu CEP?</a>
      </div>
      <div id="consulta-cep" v-if="(cep && termos) || carregandoOpcoesFrete">

        <ResumoEndereco
            class="mt-4"
            @alterar="enderecoAlterado"
            v-if="mostrarResumoEndereco"/>

        <ListaOpcoesFrete
            v-else
            @escolhido="opcaoFreteEscolhida"
            @novamente="obterEnderecosFrete"
            :empty="erroOpcoesFreteVazio"
            :error="erroOpcoesFrete"
            :loading="carregandoOpcoesFrete"
            :opcoes="tiposEntregas"/>

        <div id="formulario-endereco-parcial" class="grid grid-cols-3 gap-2"
             v-if="!esconderFormularioParcial">
          <input class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                 type="text" name="numero" placeholder="Número" id="numero"
                 v-model="numero"/>
          <input class="mt-5 col-span-2 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                 type="text" name="complemento" placeholder="Complemento" id="complemento"
                 v-model="complemento"/>
        </div>

      </div>

      <label for="termos" class="block mt-5">
        <input type="checkbox" value="1" name="termos" id="termos"
               v-model="termos" @click="mostrarTooltip = !mostrarTooltip" />
        <span class="ml-2">Eu concordo com os <a href="#">termos e condições</a></span>
        <small id="termos-aceitos-tooltip"
               class="z-10 inline-block py-2 font-bold transition-opacity text-red-700 dark:text-gray-500 text-xs uppercase"
               v-show="mostrarTooltip">Você deve aceitar os termos e condições para continuar</small>
      </label>

      <div id="botao-continuar-para-dados" class="mt-5 text-center" v-if="mostrarBotaoFinalizar">
        <button @click.prevent="abrirFormularioDadosPessoais()"
                id="botao-continuar-dados-pessoais"
                class="bg-fuchsia-500 text-white py-2.5 px-4 rounded-md text-sm"
                type="submit">Continuar
        </button>
      </div>
    </div>
  </div>
</template>
<script setup>

import {computed, onMounted, ref, watch} from "vue";
import ResumoEndereco from "./ResumoEndereco.vue";
import {cartStore} from "../store/cart.js";
import ListaOpcoesFrete from "./ListaOpcoesFrete.vue";
import {vMaska} from "maska"
import {initFlowbite} from "flowbite";

const emit = defineEmits(['concluir'])
const cart = cartStore()

const primeiroPasso = ref(true)
const termos = ref(false)

// variáveis relacionadas a interação com a consulta de frete
const carregandoOpcoesFrete = ref(false)
const erroOpcoesFrete = ref(false)
const erroOpcoesFreteVazio = ref(false)

const cep = ref(null)
const numero = ref(null)
const complemento = ref(null)
const tiposEntregas = ref([])
const mostrarTooltip = ref(true)

const esconderFormularioParcial = ref(false)
const mostrarResumoEndereco = ref(false)
const mostrarOpcoesFrete = ref(false)
const mostrarBotaoFinalizar = ref(false)

onMounted(() => {

  const endereco = cart.endereco_entrega // checa se cart.endereco_entrega está preenchido
  const tipoEntrega = cart.tipo_entrega // checa se cart.tipo_entrega está preenchido

  termos.value = cart.aceitou_termos
  mostrarTooltip.value = !termos.value

  if (endereco && tipoEntrega) {
    mostrarResumoEndereco.value = true
    esconderFormularioParcial.value = false
    mostrarOpcoesFrete.value = false
    //
    cep.value = endereco.cep
    numero.value = endereco.numero
    complemento.value = endereco.complemento
  }
  // init flowbite
  initFlowbite()
});

const abrirFormularioDadosPessoais = async () => {
  // força a atualização do endereço
  const enderecoAtualizado = {...cart.endereco_entrega}
  enderecoAtualizado.cep = cep.value
  enderecoAtualizado.numero = numero.value
  enderecoAtualizado.complemento = complemento.value
  cart.updateDeliveryAdress(enderecoAtualizado)
  emit('concluir', 'comprador')
}

const opcaoFreteEscolhida = async (tipo_entrega) => {

  mostrarResumoEndereco.value = true
  esconderFormularioParcial.value = false
  mostrarOpcoesFrete.value = false

  await cart.updateDeliveryType(tipo_entrega)

  const endereco = {...cart.endereco_entrega}
  endereco.cep = cep.value
  await cart.updateDeliveryAdress(endereco)
}

const enderecoAlterado = async () => {
  mostrarResumoEndereco.value = true
  esconderFormularioParcial.value = false
}

async function obterEnderecosFrete() {
  try {

    tiposEntregas.value = []
    erroOpcoesFrete.value = false
    mostrarOpcoesFrete.value = false
    mostrarResumoEndereco.value = false

    carregandoOpcoesFrete.value = true

    cart.aceitou_termos = true

    const endereco = await cart.obterEnderecoEntrega(cep.value)
    tiposEntregas.value = await cart.getTiposEntrega(cep.value)
    // analisar se tem opções de entrega
    if (!tiposEntregas.value.length) {
      erroOpcoesFreteVazio.value = true
    } else {
      erroOpcoesFreteVazio.value = false
      mostrarTooltip.value = false
      mostrarOpcoesFrete.value = true
    }
  } catch (e) {
    erroOpcoesFrete.value = true
  } finally {
    carregandoOpcoesFrete.value = false
  }
}

watch([termos, cep], async (newValues, oldValues) => {

  const aceitouTermosState = cart.aceitou_termos
  const aceitouTermosNow = newValues[0]
  const cepLocal = newValues[1]

  if (
      ((!aceitouTermosState && aceitouTermosNow) || (aceitouTermosState && aceitouTermosNow))
      && cepLocal) {
    // deve verificar se newValues para cep está preenchido com todos os caracteres
    if (cep.value.length < 9) {
      mostrarTooltip.value = true
      return
    }
    await obterEnderecosFrete();
  }
})

watch([numero], async (newValues, oldValues) => {
  if (newValues[0]) {
    const endereco = {...cart.endereco_entrega}
    endereco.numero = newValues[0]
    await cart.updateDeliveryAdress(endereco)
    // se o cep, entrega e endereço preenchidos, mostrar botão de finalizar compra
    mostrarBotaoFinalizar.value = !!cart.enderecoMinimoPreenchido && !!cart.tipoEntregaMinimoPreenchido
  }
})

watch([complemento], async (newValues, oldValues) => {
  if (newValues[0] !== oldValues[0]) {
    const endereco = {...cart.endereco_entrega}
    endereco.complemento = newValues[0]
    await cart.updateDeliveryAdress(endereco)
  }
})

</script>