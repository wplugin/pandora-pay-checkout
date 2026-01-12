<template>
  <form class="card-form max-w-sm mx-auto bg-slate-900" @submit="pagarCartao">
    <div class="relative">
      <label for="name-input" class="sr-only">Nome:</label>
      <input type="text" id="name-input" v-model="cardData.cardholderName"
             class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
             placeholder="NOME DO TITULAR" required/>
    </div>
    <div class="relative my-4">
      <label for="card-number-input" class="sr-only">Número do cartão:</label>
      <input type="text" id="card-number-input" v-model="cardData.cardNumber" v-maska data-maska="#### #### #### ####"
             class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pe-10 p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
             placeholder="4242 4242 4242 4242" required/>
      <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
        <svg fill="none" class="h-6 text-[#1434CB] dark:text-white" viewBox="0 0 36 21">
          <path fill="currentColor"
                d="M23.315 4.773c-2.542 0-4.813 1.3-4.813 3.705 0 2.756 4.028 2.947 4.028 4.332 0 .583-.676 1.105-1.832 1.105-1.64 0-2.866-.73-2.866-.73l-.524 2.426s1.412.616 3.286.616c2.78 0 4.966-1.365 4.966-3.81 0-2.913-4.045-3.097-4.045-4.383 0-.457.555-.957 1.708-.957 1.3 0 2.36.53 2.36.53l.514-2.343s-1.154-.491-2.782-.491zM.062 4.95L0 5.303s1.07.193 2.032.579c1.24.442 1.329.7 1.537 1.499l2.276 8.664h3.05l4.7-11.095h-3.043l-3.02 7.543L6.3 6.1c-.113-.732-.686-1.15-1.386-1.15H.062zm14.757 0l-2.387 11.095h2.902l2.38-11.096h-2.895zm16.187 0c-.7 0-1.07.37-1.342 1.016L25.41 16.045h3.044l.589-1.68h3.708l.358 1.68h2.685L33.453 4.95h-2.447zm.396 2.997l.902 4.164h-2.417l1.515-4.164z"/>
        </svg>
      </div>
    </div>
    <div class="grid grid-cols-3 gap-4 my-4">
      <div class="relative max-w-sm col-span-2">
        <div class="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none">
          <svg class="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
               fill="currentColor" viewBox="0 0 20 20">
            <path
                d="M20 4a2 2 0 0 0-2-2h-2V1a1 1 0 0 0-2 0v1h-3V1a1 1 0 0 0-2 0v1H6V1a1 1 0 0 0-2 0v1H2a2 2 0 0 0-2 2v2h20V4ZM0 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8H0v10Zm5-8h10a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2Z"/>
          </svg>
        </div>
        <label for="card-expiration-input" class="sr-only">Data expiração do cartão:</label>
        <input id="card-expiration-input" type="text" v-model="cardData.cardExpiration"
               class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
               placeholder="12/23" v-maska data-maska="##/##" required/>
      </div>
      <div class="col-span-1">
        <label for="cvv-input" class="sr-only">Código de segurança:</label>
        <input type="number" id="cvv-input" v-model="cardData.securityCode" aria-describedby="helper-text-explanation"
               class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
               placeholder="CVV" required/>
      </div>
    </div>
    <hr class="my-4"/>
    <!-- New CPF field -->
    <div class="relative">
      <label for="cpf-input" class="sr-only">CPF:</label>
      <input type="text" id="cpf-input" v-model="cardData.docNumber"
             class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
             placeholder="CPF" v-maska data-maska="###.###.###-##" required/>
    </div>
    <!-- New installments field -->
    <div class="relative my-4">
      <label for="installments-input" class="sr-only">Parcelas:</label>
      <select id="installments-input"
              class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400 dark:focus:ring-blue-500 dark:focus:border-blue-500"
              required v-model="parcelamentoEscolhido">
        <option selected value="">Selecione o número de parcelas</option>
        <!-- use o prop props.parcelasMaximas para calcular o valor e use o cart.precoTotal + frete para mostrar e limite os centavos para duas casa -->
        <option v-for="i in props.parcelasMaximas" :key="i" :value="i">{{ i }}x de R$ {{ ((cart.precoTotal + cart.custoEntrega) / i).toFixed(2) }}</option>
      </select>
    </div>
    <button type="submit"
            class="text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
      Pagar agora
    </button>
  </form>
</template>

<script setup>
import {vMaska} from "maska"
import {cartStore} from "../store/cart.js";
import {onMounted, ref} from "vue";
import { loadMercadoPago } from '@mercadopago/sdk-js';

// onMounted(() => {
//   const script = document.createElement('script');
//   script.src = "https://secure.mlstatic.com/sdk/javascript/v1/mercadopago.js";
//   document.body.appendChild(script);
// });

const cart = cartStore()
const props = defineProps({
  parcelasMaximas: Number,
})

const cardData = ref({
  cardNumber: '',
  cardholderName: '',
  cardExpirationMonth: '',
  cardExpirationYear: '',
  securityCode: '',
  docType: 'CPF',
  docNumber: ''
});

const parcelamentoEscolhido = ref(null)

const pagarCartao = async (event) => {
  event.preventDefault();

  const cardDataHydrated = {
    cardNumber: cardData.value.cardNumber.replace(/\s/g, ''),
    cardholderName: cardData.value.cardholderName,
    cardExpirationMonth: cardData.value.cardExpiration.split('/')[0],
    cardExpirationYear: cardData.value.cardExpiration.split('/')[1],
    securityCode: cardData.value.securityCode.toString(),
    identificationType: cardData.value.docType,
    identificationNumber: cardData.value.docNumber.replace(/\D/g, '')
  }

  try {
    const tokenCartao = await cart.obterTokenCartao(cardDataHydrated)
    const meta_info = {
      cardToken: tokenCartao,
      installments: parcelamentoEscolhido.value
    }

    const pagamento = await cart.iniciarMeioPagamento({id: 'cartao'}, meta_info)
    console.log(pagamento)
  } catch (e) {
    console.error('Erro ao obter token do cartão', e)
  }

}

</script>
<style scoped>
.card-form {
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);
}
</style>