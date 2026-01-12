import {createApp} from 'vue'
import {theStore} from "./store/index.js";
import App from './App.vue'

import './style.css'
import {createPinia} from "pinia";

// Valida se apiGlobal foi injetado pelo Laravel
if (typeof window.apiGlobal === 'undefined') {
    console.error('❌ apiGlobal não foi definido. Certifique-se de que o Laravel está injetando as variáveis globais corretamente.');
    
    // Apenas em desenvolvimento, permite continuar com valores mock (opcional)
    if (import.meta.env.DEV) {
        console.warn('⚠️  Modo desenvolvimento: usando valores mock. Isso não funcionará em produção.');
        window.apiGlobal = {
            wc_base_url: '',
            base_url: '',
            cart_id: null,
            cart_key: '',
            cart_endpoint: '',
            payments_endpoint: '',
            api_key: '',
            consumer_key: '',
            pandora_pay_endpoint: '',
            pandora_pay_jwt: '',
            mercadopago_public_token: '',
            wc_nonce: '',
        };
    } else {
        throw new Error('apiGlobal é obrigatório. Verifique a configuração do Laravel.');
    }
}

// Valida se utilGlobal foi injetado
if (typeof window.utilGlobal === 'undefined') {
    console.warn('⚠️  utilGlobal não foi definido. Usando valores padrão.');
    window.utilGlobal = {
        default_image: '/pandorapay-cart/assets/woocommerce-placeholder-324x324.png'
    };
}

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)
app.mount('#checkout-pandora-pay')
