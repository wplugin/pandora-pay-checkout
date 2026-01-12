<template>
  <div class="block max-w-3xl mx-auto mt-36">
    <div class="">
      <CheckoutHeader @aberto="onCarrinhoAberto" class="px-16"/>
      <div :class="{'-mt-40 pt-44':!carrinhoAberto, 'pt-10 mt-5':carrinhoAberto }"
           class="px-16 rounded-xl bg-gray-800">
        <div class="rounded-xl bg-slate-600 py-8 px-24">
          <div id="steps">
            <div id="steps-endereco">
              <FormularioEndereco
                  v-if="'endereco' === cart.etapa_checkout"
                  @concluir="navegarPara"/>
              <Resumo v-else @alterar="abrirResumo('endereco')">
                <p class="m-0" v-text="
                  cart.endereco_entrega.rua + ' - ' +
                  cart.endereco_entrega.cep + ' - ' +
                  cart.endereco_entrega.cidade +  ' / ' +
                  cart.endereco_entrega.uf +  ', ' +
                  cart.endereco_entrega.numero +
                  (cart.endereco_entrega.complemento ? ' - ' + cart.endereco_entrega.complemento : '')"></p>
              </Resumo>
            </div>
            <div id="steps-comprador" class="mt-5">
              <FormularioComprador
                  v-if="'comprador' === cart.etapa_checkout"/>
              <Resumo v-if="cart.etapa_checkout !== 'comprador' && cart.dados_comprador.cpf"
                      @alterar="abrirResumo('comprador')">
                <p class="m-0"
                   v-text="cart.dados_comprador.nome + ' - ' + cart.dados_comprador.email + ' - ' + cart.dados_comprador.telefone"></p>
              </Resumo>
            </div>
            <div id="steps-pagamento" class="mt-5">
              <FormularioPagamento
                  @escolhido="navegarPara"
                  v-if="'pagamento' === cart.etapa_checkout || 'comprador' === cart.etapa_checkout"/>
            </div>
          </div>
          <div id="totalizador" class="border-y-2 py-4">
            <div id="subtotal"
                 class="flex flex-row justify-between">
              <span class="uppercase text-slate-300 font-bold">Subtotal:</span>
              <span class="text-amber-400 uppercase font-bold"
                    v-text="cart.precoTotal"></span>
            </div>
            <div id="entrega"
                 class="flex flex-row justify-between">
              <span class="uppercase text-slate-300 font-bold">Entrega:</span>
              <span class="text-amber-400 uppercase font-bold"
                    v-text="cart.custoEntrega"></span>
            </div>
            <div id="total"
                 class="flex flex-row justify-between">
              <span class="uppercase text-slate-300 font-bold">Total:</span>
              <span class="text-emerald-500 uppercase font-bold"
                    v-text="cart.precoTotalComEntrega"></span>
            </div>
          </div>
          <div class="flex flex-row items-center justify-center mt-6">
            <img :src="conectadoCom" alt="Conectado com " class="mr-2 w-32">
            <img :src="mercadoPago" alt="MercadoPago" class="w-32">
          </div>
        </div>
        <div class="flex flex-col items-center">
          <div id="icons" class="mt-5">
            <img :src="formasPagamento"
                 class="w-80 h-auto"
                 alt="Formas de pagamento disponíveis"/>
          </div>
          <div id="logo" class="mt-5 mb-5">
            <img :src="logoPandoraPay" alt="Logo Pandora Pay">
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import CheckoutHeader from "./CheckoutHeader.vue";
import FormularioEndereco from "./FormularioEndereco.vue";
import {cartStore} from "../store/cart.js";
import {computed, onMounted, ref} from "vue";
import FormularioComprador from "./FormularioComprador.vue";
import FormularioPagamento from "./FormularioPagamento.vue";
import Resumo from "./Resumo.vue";

import conectadoCom from '../assets/conectado-com.png';
import mercadoPago from '../assets/mercado-pago-Pandora-Pay.png';
import formasPagamento from '../assets/formas-de-pagamento-mercado-pago-pandora-pay.png';
import logoPandoraPay from '../assets/pandora-pay-logo-branca.png';

const carrinhoAberto = ref(false)
const termos = ref(false)
const termosConcordado = computed(() => !!termos.value)

const cart = cartStore();

const onCarrinhoAberto = (aberto) => {
  carrinhoAberto.value = aberto
}

const abrirResumo = (etapa) => {
  cart.interromper_verificacao_pagamento = true
  cart.etapa_checkout_anterior = cart.etapa_checkout
  cart.etapa_checkout = etapa
  // verifica se etapa é comprador
  if ('comprador' === etapa) {
    cart.liberar_opcoes_pagamento = true
  }
}
const navegarPara = async (etapa) => {
  if (cart.etapa_checkout_anterior) {
    await cart.setEtapaCheckout(cart.etapa_checkout_anterior)
    cart.etapa_checkout_anterior = null
  } else {
    await cart.setEtapaCheckout(etapa)
  }
}

onMounted(() => {
  cart.initCarrinho()
  cart.obterProdutosCarrinho()
})
</script>